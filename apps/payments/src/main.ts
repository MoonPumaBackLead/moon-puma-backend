import { NestFactory } from '@nestjs/core';
import { AppModule } from '@/apps/files/src/app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { rawBody: true });
  await app.listen(process.env.port ?? 3002);
}

bootstrap();
