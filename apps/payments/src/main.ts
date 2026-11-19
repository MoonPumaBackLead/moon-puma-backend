import { NestFactory } from '@nestjs/core';
import { PaymentsModule } from '@/apps/payments/src/payments.module';

async function bootstrap() {
  const app = await NestFactory.create(PaymentsModule, { rawBody: true });
  await app.listen(process.env.port ?? 3002);
}

bootstrap();
