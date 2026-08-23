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
      this.config.getOrThrow<string>('SUPABASE_KEY'),
    );
    this.bucketName = this.config.getOrThrow<string>('SUPABASE_BUCKET');
  }

  //принимает на входе уникальное имя
  //TODO пофиксить any
  async uploadImage(fileName: string, image: Buffer, file: any): Promise<string> {
    const bufferedImage = Buffer.from(image);

    const { error } = await this.supabase.storage.from(this.bucketName).upload(fileName, bufferedImage, {
      contentType: file.mimetype,
    });

    if (error) {
      throw new InternalServerErrorException('Error during upload');
    }

    return this.getLink(fileName);
  }

  async delete(path: string): Promise<boolean> {
    const deleted = await this.deleteMany([path]);
    return deleted.length > 0;
  }

  async deleteMany(paths: string[]): Promise<string[]> {
    if (!paths.length) return [];

    const { data, error } = await this.supabase.storage.from(this.bucketName).remove(paths);

    if (error) {
      throw new InternalServerErrorException('Error during delete');
    }

    return (data ?? []).map((item) => item.name);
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
