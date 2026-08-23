import { Module } from '@nestjs/common';
import { FilesController } from './files.controller';
import { FilesService } from './files.service';
import { FilesRmqModule } from './rabbitmq/rabbitmq.module';
import { ConfigModule } from '@nestjs/config';
import { StorageModule } from '@/apps/files/src/adapters/file-storage/storage.module';

@Module({
  imports: [FilesRmqModule, ConfigModule.forRoot({ isGlobal: true }), StorageModule],
  controllers: [FilesController],
  providers: [FilesService]
})
export class FilesModule {}
