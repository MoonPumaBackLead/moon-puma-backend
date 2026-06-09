import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/apps/api/src/prisma/prisma.service';
import { Prisma } from '@/libs/prisma/generated/prisma';

@Injectable()
export class SessionsRepository {
  constructor(private readonly prisma: PrismaService) {}

  findByTokenId(tokenId: string) {
    return this.prisma.session.findUnique({ where: { tokenId } });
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

  updateSession(oldTokenId: string, sessionData: Prisma.SessionUpdateInput) {
    return this.prisma.session.update({
      where: { tokenId: oldTokenId },
      data: sessionData,
    });
  }
}
