import { Module } from '@nestjs/common';
import { FilesRmqController } from './messaging/files-rmq-controller.service';
import { CommonRMQModule } from '@/libs/rmq/rabbitmq.module';
import { FilesService } from '@/apps/files/src/files.service';
import { StorageModule } from '@/apps/files/src/adapters/file-storage/storage.module';

@Module({
  imports: [CommonRMQModule, StorageModule],
  providers: [FilesRmqController, FilesService],
  exports: [FilesRmqController]
})
export class FilesRmqModule {}
