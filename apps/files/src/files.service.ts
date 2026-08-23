import { Inject, Injectable, Logger } from '@nestjs/common';
import * as storageInterface from '../src/adapters/file-storage/storage.interface';
import { FilesRmqService } from '@/apps/files/src/rabbitmq/messaging/files-rmq.service';
import { PathsUtils } from '@/apps/files/src/paths.utils';

@Injectable()
export class FilesService {
  constructor(
    @Inject(storageInterface.IMAGE_STORAGE)
    private readonly supabaseStorage: storageInterface.FileStorage
  ) {}
  private readonly logger = new Logger(FilesService.name);
  private readonly IMAGES_FOLDER = 'images';

  async addImage(file: Express.Multer.File): Promise<string> {
    const { originalname } = file;

    const path = await this.supabaseStorage.uploadImage(originalname, file.buffer, file);
    return this.supabaseStorage.getLink(path);
  }

  /**
   * Заливает все картинки поста и возвращает их пути в хранилище.
   * Если хотя бы одна не загрузилась — удаляет уже залитые и пробрасывает ошибку,
   * чтобы не копить мусор в бакете.
   */
  public async uploadImages(files: Express.Multer.File[]): Promise<string[]> {
    const results = await Promise.allSettled(
      files.map((file) => {
        let path = `${this.IMAGES_FOLDER}/${PathsUtils.buildFileName(file.originalname)}`;
        debugger
        return this.supabaseStorage.uploadImage(
            path,
            file.buffer,
            file,
          );
        }
      )
    );

    const uploaded = results
      .filter((result): result is PromiseFulfilledResult<string> => result.status === 'fulfilled')
      .map((result) => result.value);

    const failed = results.find((result) => result.status === 'rejected');

    if (failed) {
      await this.removeImages(uploaded);
      throw failed.reason;
    }

    return uploaded;
  }

  async delete(path: string): Promise<boolean> {
    return await this.supabaseStorage.delete(path);
  }

  private async removeImages(paths: string[]): Promise<void> {
    await Promise.all(
      paths.map(async (path) => {
        try {
          const deleted = await this.supabaseStorage.delete(path);

          if (!deleted) {
            this.logger.error(`Failed to delete image from storage: ${path}`);
          }
        } catch (error) {
          this.logger.error(`Error while deleting image from storage: ${path}`, error);
        }
      })
    );
  }

  /**
   * Извлекает относительный путь к файлу из полного URL изображения.
   *
   * Метод ищет в строке URL подстроку, содержащую имя папки с изображениями,
   * и возвращает путь, начиная с этой папки. Используется для преобразования
   * публичных URL в пути для хранения в файловой системе или облачном хранилище.
   *
   * @param {string} imageUrl - Полный URL изображения (например, "https://example.com/uploads/images/photo.jpg")
   * @returns {string | null} Относительный путь к изображению, начинающийся с папки IMAGES_FOLDER,
   *                          или null, если папка не найдена в URL
   *
   * @example
   * // При IMAGES_FOLDER = 'images'
   * toStoragePath('https://site.com/uploads/images/2024/photo.jpg')
   * // Возвращает: 'images/2024/photo.jpg'
   *
   * @example
   * // При IMAGES_FOLDER = 'images'
   * toStoragePath('https://site.com/avatars/user.png')
   * // Возвращает: null (папка 'images' не найдена)
   *
   * @example
   * // При IMAGES_FOLDER = 'products'
   * toStoragePath('https://cdn.com/storage/products/catalog/item.webp')
   * // Возвращает: 'products/catalog/item.webp'
   */
  private toStoragePath(imageUrl: string): string | null {
    const index = imageUrl.indexOf(`/${this.IMAGES_FOLDER}/`);
    return index === -1 ? null : imageUrl.slice(index + 1);
  }
}
