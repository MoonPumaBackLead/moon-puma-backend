import { ForbiddenException, Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PostsRepository } from '@/apps/api/src/posts/posts.repository';
import { Prisma } from '@/libs/prisma';
import { PostData } from '@/apps/api/src/posts/types';
import { IMAGE_STORAGE, type FileStorage } from '@/apps/api/src/adapters/file-storage/storage.interface';
import { CreateOrUpdatePostDto } from '@/apps/api/src/posts/dto/create-or-update-post.dto';

@Injectable()
export class PostsService {
  private readonly logger = new Logger(PostsService.name);

  constructor(
    @Inject(IMAGE_STORAGE)
    private readonly supabaseStorage: FileStorage,
    private postsRepository: PostsRepository
  ) {}

  async create(data: PostData, file: Express.Multer.File) {
    const { userId, description } = data;
    const { originalname } = file;

    const path = await this.supabaseStorage.uploadImage('images/' + originalname + Date.now().toString(), file.buffer);
    const imageUrl = this.supabaseStorage.getLink(path);
    const post: Prisma.PostCreateInput = {
      description,
      imageUrl,
      user: { connect: { id: userId } }
    };

    return this.postsRepository.create(post);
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

    if (post.imageUrl) {
      try {
        const index = post.imageUrl.indexOf('/images/');
        const path = post.imageUrl.slice(index + 1);
        const deleted = await this.supabaseStorage.delete(path);

        if (!deleted) {
          this.logger.error(`Failed to delete image from storage for post ${postId}: ${post.imageUrl}`);
        }
      } catch (error) {
        this.logger.error(`Error while deleting image from storage for post ${postId}`, error);
      }
    }
  }
}
