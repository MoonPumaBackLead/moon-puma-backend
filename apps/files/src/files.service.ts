import { Inject, Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import * as storageInterface from '../src/adapters/file-storage/storage.interface';
import { PathsUtils } from '@/apps/files/src/paths.utils';
import { UploadAvatarPayload } from '@/libs/rmq/interfaces';

@Injectable()
export class FilesService {
  constructor(
    @Inject(storageInterface.IMAGE_STORAGE)
    private readonly supabaseStorage: storageInterface.FileStorage
  ) {}
  private readonly logger = new Logger(FilesService.name);
  private readonly IMAGES_FOLDER = 'images';
  private readonly AVATARS_FOLDER = 'avatars';

  async updateAvatar(msg: UploadAvatarPayload): Promise<string> {
    try {
      const { file, currentImageUrl } = msg;
      if (currentImageUrl) {
        const avatarPath = this.toStoragePath(currentImageUrl);
        await this.delete(avatarPath);
      }

      return await this.uploadToFolder(this.AVATARS_FOLDER, file);
    } catch (e) {
      throw new InternalServerErrorException(e.message);
    }
  }

  /**
   * Заливает все картинки поста и возвращает их пути в хранилище.
   * Если хотя бы одна не загрузилась — удаляет уже залитые и пробрасывает ошибку,
   * чтобы не копить мусор в бакете.
   */
  public async uploadImages(files: Express.Multer.File[]): Promise<string[]> {
    const results = await Promise.allSettled(
      files.map((file) => this.uploadToFolder(this.IMAGES_FOLDER, file))
    );

    const uploaded = results
      .filter((result): result is PromiseFulfilledResult<string> => result.status === 'fulfilled')
      .map((result) => result.value);

    const failed = results.find((result) => result.status === 'rejected');

    if (failed) {
      await this.removeImagesForPost(uploaded);
      throw failed.reason;
    }

    return uploaded;
  }

  async delete(path: string | null): Promise<boolean> {
    if (!path) {
      return false;
    }
    return await this.supabaseStorage.delete(path);
  }

  /**
   * Удаляет картинки поста из хранилища одним batch-запросом вместо
   * отдельного вызова на каждый файл.
   */
  public async removeImagesForPost(imageUrls: string[]): Promise<void> {
    const paths = imageUrls
      .map((imageUrl) => {
        const path = this.toStoragePath(imageUrl);

        if (!path) {
          this.logger.error(`Could not resolve storage path from image URL: ${imageUrl}`);
        }

        return path;
      })
      .filter((path): path is string => path !== null);

    if (!paths.length) return;

    try {
      const deleted = await this.supabaseStorage.deleteMany(paths);
      const notDeleted = paths.filter((path) => !deleted.includes(path));

      if (notDeleted.length) {
        this.logger.error(`Failed to delete images from storage: ${notDeleted.join(', ')}`);
      }
    } catch (error) {
      this.logger.error(`Error while deleting images from storage: ${paths.join(', ')}`, error);
    }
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

  /**
   * Заливает файл в указанную папку хранилища с сгенерированным именем.
   * Общая точка загрузки для аватарок и картинок постов.
   */
  private uploadToFolder(folder: string, file: Express.Multer.File): Promise<string> {
    return this.supabaseStorage.uploadImage(`${folder}/${PathsUtils.buildFileName(file.originalname)}`, file.buffer, file);
  }
}
