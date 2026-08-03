import { ForbiddenException, Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PostsRepository } from '@/apps/api/src/posts/posts.repository';
import { Prisma } from '@/libs/prisma';
import { PostData } from '@/apps/api/src/posts/types';
import { IMAGE_STORAGE, type FileStorage } from '@/apps/api/src/adapters/file-storage/storage.interface';
import { CreateOrUpdatePostDto } from '@/apps/api/src/posts/dto/create-or-update-post.dto';

const IMAGES_FOLDER = 'images';

@Injectable()
export class PostsService {
  private readonly logger = new Logger(PostsService.name);

  constructor(
    @Inject(IMAGE_STORAGE)
    private readonly supabaseStorage: FileStorage,
    private postsRepository: PostsRepository
  ) {}

  async create(data: PostData, files: Express.Multer.File[]) {
    const { userId, description } = data;

    const paths = await this.uploadImages(files);
    const post: Prisma.PostCreateInput = {
      description,
      imageUrls: paths.map((path) => this.supabaseStorage.getLink(path)),
      user: { connect: { id: userId } }
    };

    try {
      return await this.postsRepository.create(post);
    } catch (error) {
      // пост не создался — картинки в хранилище уже не на что ссылаться
      await this.removeImages(paths);
      throw error;
    }
  }

  async update(postId: string, userId: string, data: CreateOrUpdatePostDto) {
    const post = await this.postsRepository.findById(postId);

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (post.userId !== userId) {
      throw new ForbiddenException('You can edit only your own posts');
    }

    return this.postsRepository.update(postId, { description: data.description });
  }

  async delete(postId: string, userId: string): Promise<void> {
    const post = await this.postsRepository.findById(postId);

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (post.userId !== userId) {
      throw new ForbiddenException('You can delete only your own posts');
    }

    await this.postsRepository.delete(postId);

    const paths = post.imageUrls
      .map((imageUrl) => this.toStoragePath(imageUrl))
      .filter((path): path is string => path !== null);

    await this.removeImages(paths);
  }

  /**
   * Заливает все картинки поста и возвращает их пути в хранилище.
   * Если хотя бы одна не загрузилась — удаляет уже залитые и пробрасывает ошибку,
   * чтобы не копить мусор в бакете.
   */
  private async uploadImages(files: Express.Multer.File[]): Promise<string[]> {
    const results = await Promise.allSettled(
      files.map((file) => this.supabaseStorage.uploadImage(`${IMAGES_FOLDER}/${file.originalname}`, file.buffer))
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

  private toStoragePath(imageUrl: string): string | null {
    const index = imageUrl.indexOf(`/${IMAGES_FOLDER}/`);
    return index === -1 ? null : imageUrl.slice(index + 1);
  }
}
