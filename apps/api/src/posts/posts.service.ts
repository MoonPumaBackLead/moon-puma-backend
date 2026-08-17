import { ForbiddenException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PostsRepository } from '@/apps/api/src/posts/posts.repository';
import { PostData } from '@/apps/api/src/posts/types';
import { CreateOrUpdatePostDto } from '@/apps/api/src/posts/dto/create-or-update-post.dto';
import { AmqpConnection } from '@golevelup/nestjs-rabbitmq';
import { randomUUID as uuid } from 'crypto';
import { ConfigService } from '@nestjs/config';
import { RMQ_CONSTANTS } from '@/libs/rmq/constants';
import { ApiRmqService } from '@/apps/api/src/rabbitmq/messaging/api-rmq.service';

@Injectable()
export class PostsService {
  private readonly logger = new Logger(PostsService.name);

  constructor(
    private postsRepository: PostsRepository,
    private configService: ConfigService,
    private readonly rmqAdapter: ApiRmqService
  ) {}

  async create(data: PostData, files: Express.Multer.File[]) {
    const { userId, description } = data;

    //TODO здесь файловый сервис должен сохранить фотки поста, команда
    // const paths = await this.uploadImages(files);

    const paths = await this.rmqAdapter.uploadImages(files)

    // const post: Prisma.PostCreateInput = {
    //   description,
    //   imageUrls: paths.map((path) => this.supabaseStorage.getLink(path)),
    //   user: { connect: { id: userId } }
    // };

    // try {
    //   return await this.postsRepository.create(post);
    // } catch (error) {
    //   // пост не создался — картинки в хранилище уже не на что ссылаться
    //   await this.removeImages(paths);
    //   throw error;
    // }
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
