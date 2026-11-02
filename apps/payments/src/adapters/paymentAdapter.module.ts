import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PAYMENT_SERVICE } from '@/apps/payments/src/adapters/payments.interface';
import { StripeService } from '@/apps/payments/src/adapters/stripe/stripe.service';

@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: PAYMENT_SERVICE,
      useClass: StripeService
    }
  ],
  exports: [PAYMENT_SERVICE]
})
export class PaymentAdapterModule {}
