import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { CustomMailerModule } from '@/apps/api/src/adapters/mailer/mailer.module';
import { OAuthModule } from '@/apps/api/src/adapters/OAuth/oauth.module';
import { OAuthGoogleService } from '@/apps/api/src/auth/oauth.google.service';
import { CookieFactory } from '@/apps/api/src/auth/cookie.factory';
import { AccessTokenGuard } from '@/apps/api/src/auth/guards/access-token.guard';
import { SessionsRepository } from '@/apps/api/src/auth/sessions.repository';
import { PrismaModule } from '@/apps/api/src/prisma/prisma.module';
import { RecaptchaGuard } from '@/apps/api/src/auth/guards/recaptcha.guard';
import { HttpModule } from '@/apps/api/src/http/http.module';
import { UsersRepository } from '@/apps/api/src/users/users.repository';
import { JwtAppModule } from '@/apps/api/src/auth/jwt/jwt-app.module';

@Module({
  imports: [
    PrismaModule,
    OAuthModule,
    PassportModule,
    ConfigModule,
    CustomMailerModule,
    JwtAppModule,
    HttpModule.forFeature({
      serviceName: 'GoogleRecaptchaHttpService',
      config: {
        baseURL: 'https://www.google.com/recaptcha/api',
        enableLogging: true
      }
    })
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    CookieFactory,
    AccessTokenGuard,
    SessionsRepository,
    OAuthGoogleService,
    UsersRepository,
    RecaptchaGuard
  ],
  exports: [AccessTokenGuard, SessionsRepository]
})
export class AuthModule {}
