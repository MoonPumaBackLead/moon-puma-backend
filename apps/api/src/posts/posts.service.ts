import { Injectable } from '@nestjs/common';
import { PostsRepository } from '@/apps/api/src/posts/posts.repository';
import { Prisma } from '@/libs/prisma';
import { PostData } from '@/apps/api/src/posts/types';

@Injectable()
export class PostsService {
  constructor(private postsRepository: PostsRepository) {}

  async create(data: PostData, file: Express.Multer.File) {
    const { userId, description } = data;

    const imageUrl = '';

    const post: Prisma.PostCreateInput = {
      description,
      imageUrl,
      user: { connect: { id: userId } }
    };

    await this.postsRepository.create(post);
  }
}
