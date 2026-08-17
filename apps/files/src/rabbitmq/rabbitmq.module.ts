import { Module } from '@nestjs/common';
import { FilesRmqService } from './messaging/files-rmq.service';
import { CommonRMQModule } from '@/libs/rmq/rabbitmq.module';

@Module({
  imports: [CommonRMQModule],
  providers: [FilesRmqService],
  exports: [FilesRmqService]
})
export class FilesRmqModule {}
