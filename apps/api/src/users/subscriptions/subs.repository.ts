import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/apps/api/src/prisma/prisma.service';

@Injectable()
export class PaymentHistoryRepository {
  constructor(private readonly prisma: PrismaService) {}

  getPaymentHistory(userId: string) {
    return this.prisma.user.findUnique({ where: { id: userId }, include: { paymentHistory: true } });
  }

  create(userId: string, paymentId: string) {
    return this.prisma.paymentCheck.create({ data: { userId, paymentId } });
  }
}
