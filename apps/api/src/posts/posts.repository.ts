import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@/libs/prisma';

@Injectable()
export class PostsRepository {
  constructor(private readonly prisma: PrismaService) {}

  findById(id: string) {}

  findByUserId(userId: string) {}

  async create(data: Prisma.PostCreateInput) {
    await this.prisma.post.create({data});
  }
}
