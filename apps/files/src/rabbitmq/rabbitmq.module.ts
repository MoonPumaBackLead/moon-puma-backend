import { Module } from '@nestjs/common';
import { FilesRmqController } from './files.rmq-controller';
import { CommonRMQModule } from '@/libs/rmq/rabbitmq.module';
import { FilesModule } from '../files/files.module';

@Module({
  imports: [CommonRMQModule, FilesModule],
  providers: [FilesRmqController]
})
export class RabbitMQModule {}
