import { Module } from '@nestjs/common';
import { MessagingService } from './messaging/messaging.service';
import { AppRMQModule } from '@/libs/rmq/rabbitmq.module';

@Module({
  imports: [AppRMQModule],
  providers: [MessagingService]
})
export class FilesRmqModule {}
