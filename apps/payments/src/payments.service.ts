import { Inject, Injectable, InternalServerErrorException } from '@nestjs/common';
import { PAYMENT_SERVICE, type PaymentsInterface } from '@/apps/payments/src/adapters/payments.interface';
import Stripe from 'stripe';
import { PaymentRmqService } from '@/apps/payments/src/rabbitmq/payments.rmq-service';
import { PrismaService } from '@/apps/payments/src/prisma/prisma.service';

@Injectable()
export class PaymentService {
  constructor(
    @Inject(PAYMENT_SERVICE)
    private readonly stripeService: PaymentsInterface,
    private readonly prisma: PrismaService,
    private readonly rmqService: PaymentRmqService
  ) {}

  async createCheckoutSession(userId: string) {
    const amount = 999;
    const accessDurationDays = 30;

    const payment = await this.prisma.payment.create({
      data: {
        userId,
        amount,
        currency: 'usd',
        accessDurationDays,
        status: 'PENDING',

        // Временно задаём уникальное значение.
        // Ниже покажу, как лучше организовать создание Session.
        stripeCheckoutSessionId: `pending_${crypto.randomUUID()}`
      }
    });

    try {
      const session = await this.stripeService.createCheckoutSession(payment);

      await this.prisma.payment.update({
        where: { id: payment.id },
        data: {
          stripeCheckoutSessionId: session.id
        }
      });

      if (!session.url) {
        throw new InternalServerErrorException('Stripe Checkout URL was not returned');
      }

      return { url: session.url };
    } catch (error) {
      // В production здесь нужно аккуратно обработать
      // неопределённый результат запроса к Stripe:
      // Session могла создаться, даже если ответ потерялся.
      throw error;
    }
  }

  async fulfillPayment(session: Stripe.Checkout.Session, eventId: string, eventType: string) {
    if (session.mode !== 'payment' || session.payment_status !== 'paid') {
      return;
    }

    const paymentId = session.metadata?.paymentId;
    const userId = session.metadata?.userId;

    if (!paymentId || !userId) {
      throw new Error('Missing payment metadata');
    }

    await this.prisma.$transaction(async (tx) => {
      if (
        await tx.stripeWebhookEvent.findUnique({
          where: { id: eventId }
        })
      ) {
        return;
      }

      const payment = await tx.payment.findUnique({
        where: { id: paymentId }
      });

      if (
        !payment ||
        payment.userId !== userId ||
        payment.status === 'SUCCEEDED' ||
        payment.stripeCheckoutSessionId !== session.id ||
        payment.amount !== session.amount_total ||
        payment.currency !== session.currency
      ) {
        throw new Error('Payment validation failed');
      }

      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: 'SUCCEEDED',
          paidAt: new Date(),
          stripePaymentIntentId: typeof session.payment_intent === 'string' ? session.payment_intent : undefined
        }
      });

      await this.rmqService.grantSubscriptionEvent(userId, payment.id);
      //TODO Проверить доставку

      await tx.stripeWebhookEvent.create({
        data: {
          id: eventId,
          type: eventType
        }
      });
    });
  }
}
