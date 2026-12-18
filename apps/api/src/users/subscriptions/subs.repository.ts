import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/apps/api/src/prisma/prisma.service';

@Injectable()
export class PaymentHistoryRepository {
  constructor(private readonly prisma: PrismaService) {}

  getPaymentHistory(userId: string) {
    return this.prisma.user.findUnique({ where: { id: userId }, include: { paymentHistory: true } });
  }

  create(userId: string, paymentId: string, expAt: Date, recurring: boolean) {
    return this.prisma.subscriptionHistory.create({
      data: { userId, paymentId, expiresAt: expAt, type: recurring ? 'SUBSCRIPTION' : 'ONE_TIME' }
    });
  }
}
