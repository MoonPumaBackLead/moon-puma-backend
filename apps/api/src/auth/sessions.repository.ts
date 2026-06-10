import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/apps/api/src/prisma/prisma.service';
import { Prisma } from '@/libs/prisma/generated/prisma';

@Injectable()
export class SessionsRepository {
  constructor(private readonly prisma: PrismaService) {}

  findByTokenPairId(tokenPairId: string) {
    return this.prisma.session.findUnique({ where: { tokenPairId } });
  }

  expireAllAccessTokens(userId: string) {
    const data = {
      userId: userId,
      logoutTimeStamp: new Date(),
    };

    // return this.prisma.accessTokenBlacklistTimestamp.create({ data });
    return this.prisma.accessTokenBlacklistTimestamp.upsert({
      where: {
        userId,
      },
      update: {
        logoutTimeStamp: new Date(),
      },
      create: {
        userId: userId,
        logoutTimeStamp: new Date(),
      },
    });
  }

  getExpiredDataByUserId(userId: string) {
    return this.prisma.accessTokenBlacklistTimestamp.findUnique({
      where: { userId },
    });
  }

  deleteByTokenPairId(tokenPairId: string) {
    return this.prisma.session.delete({ where: { tokenPairId } });
  }

  deleteAllByUserId(userId: string) {
    return this.prisma.session.deleteMany({ where: { userId } });
  }

  findByDeviceId(deviceId: string) {
    return this.prisma.session.findUnique({ where: { deviceId } });
  }

  findAllByUserId(userId: string) {
    return this.prisma.session.findMany({ where: { userId } });
  }

  createSession(sessionData: Prisma.SessionCreateInput) {
    return this.prisma.session.create({ data: sessionData });
  }

  updateSession(oldtokenPairId: string, sessionData: Prisma.SessionUpdateInput) {
    return this.prisma.session.update({
      where: { tokenPairId: oldtokenPairId },
      data: sessionData,
    });
  }
}
