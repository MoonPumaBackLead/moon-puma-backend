import { Body, Controller, Get, HttpCode, HttpStatus, Post, Query, Res } from '@nestjs/common';

import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { AuthService } from '@/apps/api/src/auth/auth.service';
import { RecoverPasswordDto } from '@/apps/api/src/auth/dto/recover-password.dto';
import { ChangePasswordDto } from '@/apps/api/src/auth/dto/change-password.dto';
import { ConfirmationCodeDto } from '@/apps/api/src/auth/dto/confirmation.dto';
import type { Response } from 'express';
import { Cookie } from '@/apps/api/src/common/cookie.decorator';
import { Auth } from '@/apps/api/src/auth/decorators/auth.decorator';
import { CurrentUser } from '@/apps/api/src/common/current-user.decorator';
import type { AuthUser } from '@/libs/shared-types';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Res({ passthrough: true }) response: Response, @Body() dto: LoginDto) {
    const cookies = await this.authService.login(dto);
    cookies.forEach((cookieData) => {
      response.cookie(cookieData.name, cookieData.val, cookieData.options);
    });
  }

  @Post('recover-password')
  @HttpCode(HttpStatus.OK)
  recoverPassword(@Body() dto: RecoverPasswordDto) {
    return this.authService.recoverPassword(dto);
  }

  @Auth()
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@Cookie('access_token') accessToken: string, @Res({ passthrough: true }) response: Response) {
    await this.authService.logout(accessToken);
    response.clearCookie('access_token', { path: '/' });
    response.clearCookie('refresh_token', { path: '/api/v1/auth/refresh-token' });
  }

  @Auth()
  @Post('logout-all')
  @HttpCode(HttpStatus.OK)
  async logoutAll(@Cookie('access_token') accessToken: string, @Res({ passthrough: true }) response: Response) {
    await this.authService.logoutAll(accessToken);
    response.clearCookie('access_token', { path: '/' });
    response.clearCookie('refresh_token', { path: '/api/v1/auth/refresh-token' });
  }

  @Post('refresh-token')
  @HttpCode(HttpStatus.OK)
  async refresh(@Res({ passthrough: true }) response: Response, @Cookie('refresh_token') refreshToken: string) {
    const cookies = await this.authService.refreshCredentials(refreshToken);
    cookies.forEach((cookieData) => {
      response.cookie(cookieData.name, cookieData.val, cookieData.options);
    });
  }

  @Auth()
  @Get('me')
  me(@CurrentUser() user: AuthUser) {
    return user;
  }

  @Post('some')
  @HttpCode(HttpStatus.OK)
  some(@Cookie('access_token') accessToken: string, @Cookie('refresh_token') refreshToken: string) {
    console.log('some start =================================');
    console.log('accessToken', accessToken);
    console.log('refreshToken', refreshToken);
    console.log('some end =================================');
  }

  @Post('change-password')
  @HttpCode(HttpStatus.NO_CONTENT)
  changePassword(@Body() dto: ChangePasswordDto) {
    return this.authService.changePassword(dto);
  }

  // Пока запросы летят напрямую на бэкенд, тип запроса GET
  @Get('confirm')
  confirm(@Query() { code }: ConfirmationCodeDto) {
    return this.authService.confirm(code);
  }
}
