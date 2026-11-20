import { Injectable, InternalServerErrorException } from '@nestjs/common';
import Stripe from 'stripe';
import { PaymentsInterface } from '@/apps/payments/src/adapters/payments.interface';
import { Payment } from '@/libs/prisma';
import StripeConstructor from 'stripe';
import Response = StripeConstructor.Response;
import Session = StripeConstructor.Checkout.Session;
import { PrismaService } from '@/apps/payments/src/prisma/prisma.service';

@Injectable()
export class StripeService implements PaymentsInterface {
  //TODO инициализация в модуле?
  private readonly stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);


  constructor(private readonly prismaService: PrismaService) {}

  async createCheckoutSession(payment: Payment): Promise<Response<Session>> {
    const session = await this.stripe.checkout.sessions.create(
      {
        mode: 'payment',
        line_items: [
          {
            price_data: {
              currency: 'usd',
              unit_amount: payment.amount,
              product_data: {
                name: '30 days of premium access'
              }
            },
            quantity: 1
          }
        ],
        client_reference_id: payment.userId,
        metadata: {
          paymentId: payment.id,
          userId: payment.userId
        },
        success_url: `${process.env.FRONTEND_URL}/payment/success`,
        cancel_url: `${process.env.FRONTEND_URL}/payment/cancel`
      },
      {
        idempotencyKey: `payment-${payment.id}`
      }
    );

    if (!session) {
      throw new InternalServerErrorException('Stripe Checkout URL was not returned');
    }

    return session;
  }
}
