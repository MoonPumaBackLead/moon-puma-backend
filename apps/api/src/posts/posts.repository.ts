import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@/libs/prisma';

@Injectable()
export class PostsRepository {
  constructor(private readonly prisma: PrismaService) {}

  findById(id: string) {
    return this.prisma.post.findUnique({ where: { id } });
  }

  findByUserId(userId: string) {}

  async create(data: Prisma.PostCreateInput) {
    return this.prisma.post.create({ data });
  }

  async update(id: string, data: Prisma.PostUpdateInput) {
    return this.prisma.post.update({ where: { id }, data });
  }

  async delete(id: string) {
    return this.prisma.post.delete({ where: { id } });
  }
}
