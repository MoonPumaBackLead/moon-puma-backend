import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/apps/api/src/prisma/prisma.service';
import { Prisma } from '@/libs/prisma';

@Injectable()
export class ProfilesRepository {
  constructor(private readonly prisma: PrismaService) {}

  findById(userId: string) {
    return this.prisma.profile.findUnique({ where: { userId }, include: { user: true } });
  }

  async create(data: Prisma.ProfileCreateInput) {
    return this.prisma.profile.create({ data });
  }

  async update(userId: string, data: Prisma.ProfileUpdateInput) {
    return this.prisma.profile.update({ where: { userId }, data });
  }

  async delete(id: string) {
    return this.prisma.profile.delete({ where: { id } });
  }
}
