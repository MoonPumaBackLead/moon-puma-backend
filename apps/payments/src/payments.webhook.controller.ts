import { Controller, Headers, HttpCode, Post, Req, BadRequestException, type RawBodyRequest } from '@nestjs/common';
import { type Request } from 'express';
import Stripe from 'stripe';
import { PaymentService } from './payments.service';

@Controller('payments/webhook')
export class PaymentsWebhookController {
  private readonly stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

  constructor(private readonly paymentsService: PaymentService) {}

  @Post()
  @HttpCode(200)
  async handleWebhook(@Req() req: RawBodyRequest<Request>, @Headers('stripe-signature') signature?: string) {
    if (!signature) {
      throw new BadRequestException('Missing signature');
    }
    console.log('Webhook triggered');
    let event: Stripe.Event;

    try {
      event = this.stripe.webhooks.constructEvent(req.rawBody!, signature, process.env.STRIPE_WEBHOOK_SECRET!);
    } catch {
      throw new BadRequestException('Invalid signature');
    }

    if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
      const session = event.data.object;

      if (session.payment_status === 'paid') {
        await this.paymentsService.fulfillPayment(session, event.id, event.type);
      }
    }

    return { received: true };
  }
}
