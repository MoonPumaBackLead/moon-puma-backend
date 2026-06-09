import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './strategies/jwt.strategy';
import { AuthService } from './auth.service';
import { UsersModule } from '../users/users.module';
import { CustomMailerModule } from '@/apps/api/src/adapters/mailer/mailer.module';
import { TokensFactory } from '@/apps/api/src/auth/tokens.factory';
import { CookieFactory } from '@/apps/api/src/auth/cookie.factory';
import { AccessTokenGuard } from '@/apps/api/src/auth/guards/access-token.guard';
import { SessionsRepository } from '@/apps/api/src/auth/sessions.repository';
import { PrismaModule } from '@/apps/api/src/prisma/prisma.module';

@Module({
  imports: [PrismaModule, PassportModule, UsersModule, ConfigModule, CustomMailerModule, JwtModule.register({})],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, TokensFactory, CookieFactory, AccessTokenGuard, SessionsRepository],
  exports: [AccessTokenGuard],
})
export class AuthModule {}
