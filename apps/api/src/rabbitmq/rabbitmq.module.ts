import { forwardRef, Module } from '@nestjs/common';
import { CommonRMQModule } from '@/libs/rmq/rabbitmq.module';
import { ApiRmqService } from '@/apps/api/src/rabbitmq/messaging/api-rmq.service';
import { MessagingController } from '@/apps/api/src/rabbitmq/messaging/messaging.controller';
import { IS_DEV_MODE } from '@/libs/shared/env';
import { UsersModule } from '@/apps/api/src/users/users.module';
import { ApiRmqController } from '@/apps/api/src/rabbitmq/messaging/api.rmq-controller';

@Module({
  imports: [CommonRMQModule, forwardRef(() => UsersModule)],
  providers: [ApiRmqService, ApiRmqController],
  exports: [ApiRmqService, ApiRmqController],
  controllers: IS_DEV_MODE ? [MessagingController] : []
})
export class ApiRmqModule {}
