import { forwardRef, Module } from '@nestjs/common';
import { PaymentsRmqController } from './payments.rmq-controller';
import { CommonRMQModule } from '@/libs/rmq/rabbitmq.module';
import { PaymentsModule } from '@/apps/payments/src/payments.module';

@Module({
  imports: [CommonRMQModule, forwardRef(() => PaymentsModule)],
  providers: [PaymentsRmqController]
})
export class RabbitMQModule {}
