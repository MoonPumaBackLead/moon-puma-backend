import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { HttpExceptionFilter } from './filters';
import { IS_DEV_MODE } from '@/libs/shared/env';
import { AppLogger } from '@/libs/logger/app.logger';

const logger = new AppLogger('Bootstrap');

const getProdCorsSettings = (corsOrigin: string) => ({
  origin: corsOrigin,
  methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
  credentials: true
});
const getDevCorsSettings = () => ({
  origin: true,
  methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
  credentials: true
});

async function bootstrap() {
  // logger.debug(`ENVS: ${JSON.stringify(process.env)}`);
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  const port = process?.env?.PORT ?? config.getOrThrow<number>('API_PORT', 3001);
  const prefix = config.getOrThrow<string>('API_PREFIX', 'api/v1');
  // const corsOrigin = config.getOrThrow<string>('CORS_ORIGIN', 'http://localhost:3001');

  app.setGlobalPrefix(prefix ?? 'api/v1');
  app.use(cookieParser());
  // TODO: унести в env
  app.enableCors(IS_DEV_MODE ? getDevCorsSettings() : getProdCorsSettings('https://front.moonpuma.site'));
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      transformOptions: { enableImplicitConversion: true }
    })
  );
  app.useGlobalFilters(new HttpExceptionFilter());

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Moon Puma API')
    .setDescription('REST API документация')
    .setVersion(process.env.npm_package_version ?? '0.0.0')
    .addCookieAuth('access_token', { type: 'apiKey', in: 'cookie', name: 'access_token' })
    .addCookieAuth('refresh_token', { type: 'apiKey', in: 'cookie', name: 'refresh_token' })
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup(`${prefix}/docs`, app, document, {
    swaggerOptions: { withCredentials: true, persistAuthorization: true }
  });

  await app.listen(port);
  logger.log(`API listening on http://localhost:${port}/${prefix}`);
}

bootstrap().catch((error) => {
  logger.error('Bootstrap failed', error);
  process.exit(1);
});
