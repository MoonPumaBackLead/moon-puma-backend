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

  async findMany(pageNumber: number, userId: string | undefined = undefined): Promise<Paginated<ViewPostDto>> {
    const pageSize = userId ? this.pageSizeForUser : this.pageSize;
    const postCount = await this.prisma.post.count({ where: { userId: userId } });
    const posts = await this.prisma.post.findMany({
      take: pageSize,
      skip: pageSize * (pageNumber - 1),
      orderBy: { createdAt: 'desc' },
      where: { userId: userId }
    });

    return Paginate<ViewPostDto>(posts, pageNumber, pageSize, postCount);
  }

  async getPostById(postId: string): Promise<ViewPostDto | null> {
    return this.prisma.post.findFirst({
      where: { id: postId }
    });
  }
}
