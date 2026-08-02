import { FileStorage } from '../storage.interface';
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class SupabaseStorage implements FileStorage {
  private supabase: SupabaseClient;
  private bucketName: string;

  constructor(private readonly config: ConfigService) {
    this.supabase = createClient<any, 'public', 'public'>(
      this.config.getOrThrow<string>('SUPABASE_URL'),
      this.config.getOrThrow<string>('SUPABASE_KEY')
    );
    this.bucketName = this.config.getOrThrow<string>('SUPABASE_BUCKET');
  }

  async uploadImage(fileName: string, image: Buffer): Promise<string> {
    const path = 'images/' + fileName + Date.now().toString();
    const { error } = await this.supabase.storage.from(this.bucketName).upload(path, image);

    if (error) {
      console.error(error);
      throw new InternalServerErrorException('Error during upload');
    }

    return path;
  }

  async delete(path: string): Promise<boolean> {
    const { error } = await this.supabase.storage.from(this.bucketName).remove([path]);

    return !error;
  }

  async deleteAll(): Promise<boolean> {
    const { data, error: listError } = await this.supabase.storage.from(this.bucketName).list('', {
      limit: 1000
    });
    if (listError) {
      console.error(listError);
      return false;
    }
    if (!data || data.length === 0) return true;

    const paths = data.map((item) => item.name);
    const { error: removeError } = await this.supabase.storage.from(this.bucketName).remove(paths);

    if (removeError) {
      console.error(removeError);
      return false;
    }
    return true;
  }

  getLink(path: string): string {
    return this.supabase.storage.from(this.bucketName).getPublicUrl(path)?.data?.publicUrl;
  }
}
