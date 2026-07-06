import { Body, Controller, Get, HttpCode, HttpStatus, Post, Query, Res, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse
} from '@nestjs/swagger';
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
import { Auth } from '@/apps/api/src/auth/decorators/auth.decorator';
import { CurrentUser } from '@/apps/api/src/common/decorators/current-user.decorator';
import type { AuthUser } from '@/libs/shared-types';
import { ThrottlerGuard } from '@nestjs/throttler';
import { RecaptchaGuard } from '@/apps/api/src/auth/guards/recaptcha.guard';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly googleService: GoogleOAuthAdapter,
    private readonly authGoogleService: OAuthGoogleService
  ) {}

  @ApiOperation({
    summary: 'Регистрация пользователя',
    description: 'Создаёт пользователя и отправляет на email письмо со ссылкой подтверждения. Тело ответа пустое.'
  })
  @ApiCreatedResponse({ description: 'Пользователь создан, письмо с подтверждением отправлено.' })
  @ApiBadRequestResponse({ description: 'Ошибка валидации тела запроса.' })
  @ApiConflictResponse({ description: 'Email или имя пользователя уже заняты.' })
  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @ApiOperation({
    summary: 'Логин по email и паролю',
    description:
      'При успехе выставляет HttpOnly-cookie access_token и refresh_token. Тело ответа пустое. На данный момент рекапча отключена, recaptchaValue не передаётся'
  })
  @ApiOkResponse({ description: 'Успешный вход. В ответе Set-Cookie: access_token, refresh_token.' })
  @ApiBadRequestResponse({ description: 'Ошибка валидации тела запроса.' })
  @ApiUnauthorizedResponse({ description: 'Неверный email или пароль.' })
  @ApiForbiddenResponse({ description: 'Не пройдена reCAPTCHA или превышен лимит запросов.' })
  @UseGuards(ThrottlerGuard)
  //пока что рекапча гард закомментирован
  // @UseGuards(ThrottlerGuard, RecaptchaGuard)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Res({ passthrough: true }) response: Response, @Body() dto: LoginDto) {
    const cookies = await this.authService.login(dto);
    cookies.forEach((cookieData) => {
      response.cookie(cookieData.name, cookieData.val, cookieData.options);
    });
  }

  @ApiOperation({
    summary: 'Запрос восстановления пароля',
    description: 'Отправляет на email ссылку с кодом для смены пароля. Тело ответа пустое.'
  })
  @ApiOkResponse({
    description: 'Если email существует, на него отправлено письмо со ссылкой восстановления.'
  })
  @ApiBadRequestResponse({ description: 'Ошибка валидации тела запроса.' })
  @ApiTooManyRequestsResponse({ description: 'Превышен лимит запросов.' })
  @UseGuards(ThrottlerGuard)
  @Post('recover-password')
  @HttpCode(HttpStatus.OK)
  recoverPassword(@Body() dto: RecoverPasswordDto) {
    return this.authService.recoverPassword(dto);
  }

  @ApiCookieAuth('access_token')
  @ApiOperation({
    summary: 'Выход из текущей сессии',
    description:
      'Завершает текущую сессию по access_token, отзывает её токены и очищает cookie access_token и refresh_token.'
  })
  @ApiNoContentResponse({ description: 'Сессия завершена, cookie очищены.' })
  @ApiUnauthorizedResponse({ description: 'Отсутствует или недействителен access_token.' })
  @Auth()
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(@Cookie('access_token') accessToken: string, @Res({ passthrough: true }) response: Response) {
    await this.authService.logout(accessToken);
    response.clearCookie('access_token', { path: '/' });
    response.clearCookie('refresh_token', { path: '/api/v1/auth/refresh-token' });
  }

  @ApiCookieAuth('access_token')
  @ApiOperation({
    summary: 'Выход со всех устройств',
    description: 'Завершает все сессии пользователя, отзывает все его токены и очищает cookie текущего устройства.'
  })
  @ApiNoContentResponse({ description: 'Все сессии завершены, cookie текущего устройства очищены.' })
  @ApiUnauthorizedResponse({ description: 'Отсутствует или недействителен access_token.' })
  @Auth()
  @Post('logout-all')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logoutAll(@Cookie('access_token') accessToken: string, @Res({ passthrough: true }) response: Response) {
    await this.authService.logoutAll(accessToken);
    response.clearCookie('access_token', { path: '/' });
    response.clearCookie('refresh_token', { path: '/api/v1/auth/refresh-token' });
  }

  @ApiCookieAuth('refresh_token')
  @ApiOperation({
    summary: 'Обновление пары токенов',
    description:
      'По действительному refresh_token из cookie выдаёт новую пару токенов и обновляет cookie access_token и refresh_token.'
  })
  @ApiOkResponse({ description: 'Токены обновлены. В ответе Set-Cookie: access_token, refresh_token.' })
  @ApiUnauthorizedResponse({ description: 'Отсутствует, недействителен или просрочен refresh_token.' })
  @Post('refresh-token')
  @HttpCode(HttpStatus.OK)
  async refresh(@Res({ passthrough: true }) response: Response, @Cookie('refresh_token') refreshToken: string) {
    const cookies = await this.authService.refreshCredentials(refreshToken);
    cookies.forEach((cookieData) => {
      response.cookie(cookieData.name, cookieData.val, cookieData.options);
    });
  }

  @ApiCookieAuth('access_token')
  @ApiOperation({
    summary: 'Текущий пользователь',
    description: 'Возвращает данные авторизованного пользователя по access_token.'
  })
  @ApiOkResponse({
    description: 'Данные текущего пользователя.',
    schema: { type: 'object', properties: { id: { type: 'string' } } }
  })
  @ApiUnauthorizedResponse({ description: 'Отсутствует или недействителен access_token.' })
  @Auth()
  @Get('me')
  me(@CurrentUser() user: AuthUser) {
    return user;
  }

  @ApiOperation({
    summary: 'Смена пароля по коду восстановления',
    description: 'Устанавливает новый пароль по коду восстановления из письма. Тело ответа пустое.'
  })
  @ApiNoContentResponse({ description: 'Пароль изменён.' })
  @ApiBadRequestResponse({
    description: 'Код восстановления недействителен или просрочен, либо ошибка валидации тела запроса.'
  })
  @ApiTooManyRequestsResponse({ description: 'Превышен лимит запросов.' })
  @UseGuards(ThrottlerGuard)
  @Post('change-password')
  @HttpCode(HttpStatus.NO_CONTENT)
  changePassword(@Body() dto: ChangePasswordDto) {
    return this.authService.changePassword(dto);
  }

  // Пока запросы летят напрямую на бэкенд, тип запроса GET
  @ApiOperation({
    summary: 'Подтверждение email',
    description: 'Подтверждает регистрацию по коду из письма (UUID v4).'
  })
  @ApiOkResponse({ description: 'Email успешно подтверждён.' })
  @ApiBadRequestResponse({
    description: 'Код уже использован, просрочен или имеет некорректный формат.'
  })
  @ApiNotFoundResponse({ description: 'Код подтверждения не найден.' })
  @Get('confirm')
  confirm(@Query() { code }: ConfirmationCodeDto) {
    return this.authService.confirm(code);
  }

  @ApiOperation({
    summary: 'Получение ссылки на окно подтверждения Google'
  })
  @ApiOkResponse({ description: 'В теле ответа { url: *ссылка* }' })
  @Get('google/url')
  getGoogleUrl() {
    return {
      url: this.googleService.getAuthUrl()
    };
  }

  @ApiOperation({
    summary: 'Логин или регистрация по коду согласия пользователя от Google',
    description:
      'Принимает код согласия и создает пользователя, если такого email еще нет, потом выдает пару cookie access_token и refresh_token.'
  })
  @ApiOkResponse({ description: 'Успешный вход. В ответе Set-Cookie: access_token, refresh_token.' })
  @ApiUnauthorizedResponse({ description: 'Код согласия невалиден' })
  @ApiTooManyRequestsResponse({ description: 'Превышен лимит запросов.' })
  @UseGuards(ThrottlerGuard)
  @Post('google/login')
  async loginWithGoogle(@Res({ passthrough: true }) response: Response, @Query() { code }: ConsentCodeDto) {
    const cookies = await this.authGoogleService.authorize(code);
    cookies.forEach((cookieData) => {
      response.cookie(cookieData.name, cookieData.val, cookieData.options);
    });
  }
}
