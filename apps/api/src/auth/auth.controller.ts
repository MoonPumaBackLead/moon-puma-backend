import { Body, Controller, Get, HttpCode, HttpStatus, Post, Query } from '@nestjs/common';

import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { AuthService } from '@/apps/api/src/auth/auth.service';
import { RecoverPasswordDto } from '@/apps/api/src/auth/dto/recover-password.dto';
import { ChangePasswordDto } from '@/apps/api/src/auth/dto/change-password.dto';
import { ConfirmationCodeDto } from '@/apps/api/src/auth/dto/confirmation.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Post('recover-password')
  @HttpCode(HttpStatus.OK)
  recoverPassword(@Body() dto: RecoverPasswordDto) {
    return this.authService.recoverPassword(dto);
  }

  @Post('change-password')
  @HttpCode(HttpStatus.NO_CONTENT)
  changePassword(@Body() dto: ChangePasswordDto) {
    return this.authService.changePassword(dto);
  }

  // Пока запросы летят напрямую на бэкенд, тип запроса GET
  @Get('confirm')
  confirm(@Query('code') { code }: ConfirmationCodeDto) {
    return this.authService.confirm(code);
  }
}
