import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PAYMENT_SERVICE } from '@/apps/payments/src/adapters/payments.interface';
import { StripeService } from '@/apps/payments/src/adapters/stripe/stripe.service';
import { PrismaModule } from '@/apps/payments/src/prisma/prisma.module';
import { PaymentService } from '@/apps/payments/src/payments.service';
import { PaymentRmqService } from '@/apps/payments/src/rabbitmq/payments.rmq-service';
import { CommonRMQModule } from '@/libs/rmq/rabbitmq.module';
import { PaymentsWebhookController } from '@/apps/payments/src/payments.webhook.controller';
import { PaymentsRmqController } from '@/apps/payments/src/rabbitmq/payments.rmq-controller';

//TODO проанализировать получившийся модуль, декомпозировать на независимые непересекающиеся части(возможно распил в рамках одного сервиса)
@Module({
  imports: [ConfigModule, PrismaModule, CommonRMQModule],
  controllers: [PaymentsWebhookController],
  providers: [
    {
      provide: PAYMENT_SERVICE,
      useClass: StripeService
    },
    PaymentsRmqController,
    PaymentService,
    PaymentRmqService
  ]
})
export class RootModule {}
