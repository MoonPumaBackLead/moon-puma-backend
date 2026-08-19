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

  private generateRandomName(): string {
    // Варианты:
    // 1. UUID (самый простой)
    return crypto.randomUUID();

    // 2. Короткая строка из букв и цифр
    // return Math.random().toString(36).substring(2, 15);

    // 3. Timestamp + случайное число
    // return Date.now().toString(36) + Math.random().toString(36).substring(2, 8);
  }

  async uploadImage(fileName: string, image: Buffer, file:any): Promise<string> {
    // 1. Извлекаем расширение файла
    const extension = fileName.includes('.') ? fileName.split('.').pop() : '';

    // 2. Генерируем случайное имя (без расширения)
    const randomName = this.generateRandomName(); // или crypto.randomUUID()

    // 3. Формируем новое имя: случайное_имя.расширение
    const newFileName = extension ? `${randomName}.${extension}` : randomName;

    // 4. Формируем путь
    const path = newFileName



    const bufferedImage = Buffer.from(image);

    console.log('Original size:', file.size);
    console.log('Restored buffer size:', bufferedImage.length); // Должно совпадать!




    debugger

    const { error } = await this.supabase.storage.from(this.bucketName).upload(path, bufferedImage, {
      contentType:file.mimetype,
    });

    debugger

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
