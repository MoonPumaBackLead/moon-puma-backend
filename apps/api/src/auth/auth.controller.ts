import { Body, Controller, Get, HttpCode, HttpStatus, Post, Query, Res, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { AuthService } from '@/apps/api/src/auth/auth.service';
import { RecoverPasswordDto } from '@/apps/api/src/auth/dto/recover-password.dto';
import { ChangePasswordDto } from '@/apps/api/src/auth/dto/change-password.dto';
import { ConfirmationCodeDto } from '@/apps/api/src/auth/dto/confirmation.dto';
import { GoogleOAuthAdapter } from '@/apps/api/src/adapters/OAuth/goggle/google.service';
import { OAuthGoogleService } from '@/apps/api/src/auth/oauth.google.service';
import { ConsentCodeDto } from '@/apps/api/src/adapters/OAuth/goggle/consent-code.dto';
import type { Response } from 'express';
import { Cookie } from '@/apps/api/src/common/decorators/cookie.decorator';
import { ThrottlerGuard } from '@nestjs/throttler';

import {
  RegisterDocs,
  LoginDocs,
  RecoverPasswordDocs,
  LogoutDocs,
  LogoutAllDocs,
  RefreshTokenDocs,
  ChangePasswordDocs,
  ConfirmEmailDocs,
  GoogleUrlDocs,
  GoogleLoginDocs,
} from './auth.swagger';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly googleService: GoogleOAuthAdapter,
    private readonly authGoogleService: OAuthGoogleService,
  ) {}

  @RegisterDocs()
  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @LoginDocs()
  @UseGuards(ThrottlerGuard)
  // пока что рекапча гард закомментирован
  // @UseGuards(ThrottlerGuard, RecaptchaGuard)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Res({ passthrough: true }) response: Response, @Body() dto: LoginDto) {
    const cookies = await this.authService.login(dto);
    cookies.forEach((cookieData) => {
      response.cookie(cookieData.name, cookieData.val, cookieData.options);
    });
  }

  @RecoverPasswordDocs()
  @UseGuards(ThrottlerGuard)
  @Post('recover-password')
  @HttpCode(HttpStatus.OK)
  recoverPassword(@Body() dto: RecoverPasswordDto) {
    return this.authService.recoverPassword(dto);
  }

  @LogoutDocs()
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(@Cookie('access_token') accessToken: string, @Res({ passthrough: true }) response: Response) {
    await this.authService.logout(accessToken);
    response.clearCookie('access_token', { path: '/' });
    response.clearCookie('refresh_token', { path: '/api/v1/auth/refresh-token' });
  }

  @LogoutAllDocs()
  @Post('logout-all')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logoutAll(@Cookie('access_token') accessToken: string, @Res({ passthrough: true }) response: Response) {
    await this.authService.logoutAll(accessToken);
    response.clearCookie('access_token', { path: '/' });
    response.clearCookie('refresh_token', { path: '/api/v1/auth/refresh-token' });
  }

  @RefreshTokenDocs()
  @Post('refresh-token')
  @HttpCode(HttpStatus.OK)
  async refresh(@Res({ passthrough: true }) response: Response, @Cookie('refresh_token') refreshToken: string) {
    const cookies = await this.authService.refreshCredentials(refreshToken);
    cookies.forEach((cookieData) => {
      response.cookie(cookieData.name, cookieData.val, cookieData.options);
    });
  }

  @ChangePasswordDocs()
  @UseGuards(ThrottlerGuard)
  @Post('change-password')
  @HttpCode(HttpStatus.NO_CONTENT)
  changePassword(@Body() dto: ChangePasswordDto) {
    return this.authService.changePassword(dto);
  }

  // Пока запросы летят напрямую на бэкенд, тип запроса GET
  @ConfirmEmailDocs()
  @Get('confirm')
  confirm(@Query() { code }: ConfirmationCodeDto) {
    return this.authService.confirm(code);
  }

  @GoogleUrlDocs()
  @Get('google/url')
  getGoogleUrl() {
    return {
      url: this.googleService.getAuthUrl(),
    };
  }

  @GoogleLoginDocs()
  @UseGuards(ThrottlerGuard)
  @Post('google/login')
  async loginWithGoogle(@Res({ passthrough: true }) response: Response, @Query() { code }: ConsentCodeDto) {
    const cookies = await this.authGoogleService.authorize(code);
    cookies.forEach((cookieData) => {
      response.cookie(cookieData.name, cookieData.val, cookieData.options);
    });
  }
}