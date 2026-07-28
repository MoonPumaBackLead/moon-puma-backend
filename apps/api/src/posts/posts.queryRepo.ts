import { PrismaService } from '@/apps/api/src/prisma/prisma.service';
import { Paginate, Paginated } from '@/libs/shared-types/src';
import { ViewPostDto } from '@/apps/api/src/posts/dto/view-post.dto';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PostsQueryRepo {
  private readonly pageSizeForUser: number; // TODO: better naming
  private readonly pageSize: number;
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService
  ) {
    this.pageSizeForUser = this.config.getOrThrow('PAGE_SIZE_FOR_USER', 8);
    this.pageSize = this.config.getOrThrow('PAGE_SIZE', 4);
  }

  async findManyOfUser(userId: string, pageNumber: number): Promise<Paginated<ViewPostDto>> {
    const postCount = await this.prisma.post.count({ where: { userId: userId } });
    const posts = await this.prisma.post.findMany({
      take: this.pageSizeForUser,
      skip: this.pageSizeForUser * (pageNumber - 1),
      orderBy: { createdAt: 'desc' },
      where: { userId: userId }
    });

    return Paginate<ViewPostDto>(posts, pageNumber, this.pageSizeForUser, postCount);
  }

  async findMany(pageNumber: number): Promise<Paginated<ViewPostDto>> {
    const postCount = await this.prisma.post.count();
    const posts = await this.prisma.post.findMany({
      take: this.pageSize,
      skip: this.pageSize * (pageNumber - 1),
      orderBy: { createdAt: 'desc' }
    });

    return Paginate<ViewPostDto>(posts, pageNumber, this.pageSize, postCount);
  }

  async getPostById(postId: string): Promise<ViewPostDto | null> {
    return this.prisma.post.findFirst({
      where: { id: postId }
    });
  }
}
