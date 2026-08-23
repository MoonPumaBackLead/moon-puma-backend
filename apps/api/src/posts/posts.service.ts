import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException
} from '@nestjs/common';
import { PostsRepository } from '@/apps/api/src/posts/posts.repository';
import { PostData } from '@/apps/api/src/posts/types';
import { CreateOrUpdatePostDto } from '@/apps/api/src/posts/dto/create-or-update-post.dto';
import { ConfigService } from '@nestjs/config';
import { ApiRmqService } from '@/apps/api/src/rabbitmq/messaging/api-rmq.service';
import { Prisma } from '@/libs/prisma/generated/prisma';
import { RmqResponseStatuses } from '@/libs/rmq/interfaces';

@Injectable()
export class PostsService {
  private readonly logger = new Logger(PostsService.name);

  constructor(
    private postsRepository: PostsRepository,
    private configService: ConfigService,
    private readonly rmqAdapter: ApiRmqService
  ) {}

  async create(data: PostData, files: Express.Multer.File[]) {
    try {
      const { userId, description } = data;
      const { status, payload } = await this.rmqAdapter.uploadImagesCommand(files);

      if (!status || status === RmqResponseStatuses.ERROR) {
        throw new InternalServerErrorException(
          'Failed to upload post images: files service did not respond successfully'
        );
      }

      const post: Prisma.PostCreateInput = {
        description,
        imageUrls: payload,
        user: { connect: { id: userId } }
      };

      return await this.postsRepository.create(post);
    } catch (error) {
      this.logger.error(error);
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

    const paths = post.imageUrls.filter((path): path is string => path !== null);

    //TODO здесь файловый сервис должен удалить фотки поста, команда
    // передадим post.imageUrls которые на стороне файлового сервсив будут обработаны через toStoragePath, будет вызов await this.removeImages(post.imageUrls)
    // await this.removeImages(paths);
  }
}
