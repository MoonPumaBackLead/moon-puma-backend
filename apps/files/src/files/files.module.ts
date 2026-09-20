import { Module } from '@nestjs/common';
import { FilesService } from './files.service';
import { StorageModule } from '@/apps/files/src/adapters/file-storage/storage.module';

@Module({
  imports: [StorageModule],
  providers: [FilesService, StorageModule],
  exports: [FilesService]
})
export class FilesModule {}
