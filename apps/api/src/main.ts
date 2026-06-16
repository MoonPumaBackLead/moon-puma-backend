import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import { HttpExceptionFilter } from './filters';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  const port = config.getOrThrow<number>('API_PORT', 3001);
  const prefix = config.getOrThrow<string>('API_PREFIX', 'api/v1');
  const corsOrigin = config.getOrThrow<string>('CORS_ORIGIN', 'http://localhost:3001');

  app.setGlobalPrefix(prefix ?? 'api/v1');
  app.use(cookieParser());
  // app.enableCors({ origin: corsOrigin, credentials: true });
  // app.enableCors();

  app.enableCors({
    origin: true, // TEST ONLY: reflect any request origin (works with credentials, unlike '*')
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true, // Set to true if you pass cookies or authorization headers
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );
  app.useGlobalFilters(new HttpExceptionFilter());

  await app.listen(process.env.PORT ?? port);
  console.log(`API listening on http://localhost:${port}/${prefix}`);
}
bootstrap();
