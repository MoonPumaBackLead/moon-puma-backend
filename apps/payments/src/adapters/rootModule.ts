import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PAYMENT_SERVICE } from '@/apps/payments/src/adapters/payments.interface';
import { StripeService } from '@/apps/payments/src/adapters/stripe/stripe.service';
import { PrismaService } from '@/apps/payments/src/prisma/prisma.service';
import { PrismaModule } from '@/apps/payments/src/prisma/prisma.module';

import { PaymentService } from '@/apps/payments/src/payments.service';
import { PaymentRmqService } from '@/apps/payments/src/rabbitmq/payments.rmq-service';
import { CommonRMQModule } from '@/libs/rmq/rabbitmq.module';

//TODO проанализировать получившийся модуль, декомпозировать на независимые непересекающиеся части(возможно распил в рамках одного сервиса)
@Module({
  imports: [ConfigModule, PrismaModule, CommonRMQModule],
  providers: [
    {
      provide: PAYMENT_SERVICE,
      inject: [PrismaService],
      //TODO наверное StripeService делает атомарную операцию, без работы бд,
      useFactory: (prismaService: PrismaService) => {
        return new StripeService(prismaService);
      },

    },
    PaymentService,
    PaymentRmqService,
  ],
})
export class RootModule {}