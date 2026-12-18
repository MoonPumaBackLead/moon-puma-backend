import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/apps/api/src/prisma/prisma.service';
import { Prisma, ProfileType } from '@/libs/prisma';
import { DateUtil } from '@/apps/api/src/common/utils/date.util';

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

  async updateLastSubscription(userId: string, expiresAt: Date) {
    const profile = await this.findById(userId);
    if (!profile) {
      throw new NotFoundException('User profile not found');
    }
    if (profile.subscriptionExpiresAt && DateUtil.isAfter(profile.subscriptionExpiresAt, expiresAt)) {
      return profile;
    }
    return this.update(userId, {
      subscriptionTier: ProfileType.Business,
      subscriptionExpiresAt: expiresAt
    });
  }

  async delete(id: string) {
    return this.prisma.profile.delete({ where: { id } });
  }
}
