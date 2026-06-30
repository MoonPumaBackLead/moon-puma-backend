import { Injectable } from '@nestjs/common';
import { PostsRepository } from '@/apps/api/src/posts/posts.repository';

@Injectable()
export class PostsService {
  constructor(private postsRepository: PostsRepository) {}
}
