import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './strategies/jwt.strategy';
import { AuthService } from './auth.service';
import { UsersModule } from '../users/users.module';
import { CustomMailerModule } from '@/apps/api/src/adapters/mailer/mailer.module';
import { TokensService } from '@/apps/api/src/auth/tokens.service';
import { CookieService } from '@/apps/api/src/auth/cookie.service';
import { AccessTokenGuard } from '@/apps/api/src/auth/guards/access-token.guard';

@Module({
  imports: [PassportModule, UsersModule, ConfigModule, CustomMailerModule, JwtModule.register({})],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, TokensService, CookieService, AccessTokenGuard],
  exports: [AccessTokenGuard],
})
export class AuthModule {}
