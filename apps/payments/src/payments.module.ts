import { forwardRef, Module } from '@nestjs/common';
import { PrismaModule } from '@/apps/payments/src/prisma/prisma.module';
import { PaymentAdapterModule } from '@/apps/payments/src/adapters/paymentAdapter.module';
import { PaymentService } from '@/apps/payments/src/payments.service';
import { RabbitMQModule } from './rabbitmq/rabbitmq.module';

@Module({
  imports: [PrismaModule, PaymentAdapterModule, forwardRef(() => RabbitMQModule)],
  providers: [PaymentService],
  exports: [PaymentService]
})
export class PaymentsModule {}
