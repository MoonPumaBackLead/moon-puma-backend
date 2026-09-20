import { Module } from '@nestjs/common';
import { CommonRMQModule } from '@/libs/rmq/rabbitmq.module';
import { ApiRmqService } from '@/apps/api/src/rabbitmq/messaging/api-rmq.service';
import { MessagingController } from '@/apps/api/src/rabbitmq/messaging/messaging.controller';
import { IS_DEV_MODE } from '@/libs/shared/env';

@Module({
  imports: [CommonRMQModule],
  providers: [ApiRmqService],
  exports: [ApiRmqService],
  controllers: IS_DEV_MODE ? [MessagingController] : []
})
export class ApiRmqModule {}
