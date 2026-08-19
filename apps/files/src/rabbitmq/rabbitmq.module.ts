import { Module } from '@nestjs/common';
import { FilesRmqService } from './messaging/files-rmq.service';
import { CommonRMQModule } from '@/libs/rmq/rabbitmq.module';
import { FilesService } from '@/apps/files/src/files.service';
import { StorageModule } from '@/apps/files/src/adapters/file-storage/storage.module';

@Module({
  imports: [CommonRMQModule, StorageModule],
  providers: [FilesRmqService, FilesService],
  exports: [FilesRmqService]
})
export class FilesRmqModule {}
