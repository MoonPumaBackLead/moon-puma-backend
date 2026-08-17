import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { IMAGE_STORAGE } from '../file-storage/storage.interface';
import { SupabaseStorage } from '../file-storage/supabase/supabase.service';

@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: IMAGE_STORAGE,
      useClass: SupabaseStorage
    }
  ],
  exports: [IMAGE_STORAGE]
})
export class StorageModule {}
