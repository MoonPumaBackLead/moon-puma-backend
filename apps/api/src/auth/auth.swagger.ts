import { applyDecorators } from '@nestjs/common';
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
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Auth } from '@/apps/api/src/auth/decorators/auth.decorator';

export function RegisterDocs() {
  return applyDecorators(
    ApiOperation({
      summary: 'Регистрация пользователя',
      description:
        'Создаёт пользователя и отправляет на email письмо со ссылкой подтверждения. Тело ответа пустое.',
    }),
    ApiCreatedResponse({ description: 'Пользователь создан, письмо с подтверждением отправлено.' }),
    ApiBadRequestResponse({ description: 'Ошибка валидации тела запроса.' }),
    ApiConflictResponse({ description: 'Email или имя пользователя уже заняты.' }),
  );
}

export function LoginDocs() {
  return applyDecorators(
    ApiOperation({
      summary: 'Логин по email и паролю',
      description:
        'При успехе выставляет HttpOnly-cookie access_token и refresh_token. Тело ответа пустое. На данный момент рекапча отключена, recaptchaValue не передаётся.',
    }),
    ApiOkResponse({ description: 'Успешный вход. В ответе Set-Cookie: access_token, refresh_token.' }),
    ApiBadRequestResponse({ description: 'Ошибка валидации тела запроса.' }),
    ApiUnauthorizedResponse({ description: 'Неверный email или пароль.' }),
    ApiForbiddenResponse({ description: 'Не пройдена reCAPTCHA или превышен лимит запросов.' }),
  );
}

export function RecoverPasswordDocs() {
  return applyDecorators(
    ApiOperation({
      summary: 'Запрос восстановления пароля',
      description: 'Отправляет на email ссылку с кодом для смены пароля. Тело ответа пустое.',
    }),
    ApiOkResponse({
      description: 'Если email существует, на него отправлено письмо со ссылкой восстановления.',
    }),
    ApiBadRequestResponse({ description: 'Ошибка валидации тела запроса.' }),
    ApiTooManyRequestsResponse({ description: 'Превышен лимит запросов.' }),
  );
}

export function LogoutDocs() {
  return applyDecorators(
    ApiCookieAuth('access_token'),
    ApiOperation({
      summary: 'Выход из текущей сессии',
      description:
        'Завершает текущую сессию по access_token, отзывает её токены и очищает cookie access_token и refresh_token.',
    }),
    ApiNoContentResponse({ description: 'Сессия завершена, cookie очищены.' }),
    ApiUnauthorizedResponse({ description: 'Отсутствует или недействителен access_token.' }),
    Auth(),
  );
}

export function LogoutAllDocs() {
  return applyDecorators(
    ApiCookieAuth('access_token'),
    ApiOperation({
      summary: 'Выход со всех устройств',
      description:
        'Завершает все сессии пользователя, отзывает все его токены и очищает cookie текущего устройства.',
    }),
    ApiNoContentResponse({ description: 'Все сессии завершены, cookie текущего устройства очищены.' }),
    ApiUnauthorizedResponse({ description: 'Отсутствует или недействителен access_token.' }),
    Auth(),
  );
}

export function RefreshTokenDocs() {
  return applyDecorators(
    ApiCookieAuth('refresh_token'),
    ApiOperation({
      summary: 'Обновление пары токенов',
      description:
        'По действительному refresh_token из cookie выдаёт новую пару токенов и обновляет cookie access_token и refresh_token.',
    }),
    ApiOkResponse({ description: 'Токены обновлены. В ответе Set-Cookie: access_token, refresh_token.' }),
    ApiUnauthorizedResponse({ description: 'Отсутствует, недействителен или просрочен refresh_token.' }),
  );
}

export function ChangePasswordDocs() {
  return applyDecorators(
    ApiOperation({
      summary: 'Смена пароля по коду восстановления',
      description: 'Устанавливает новый пароль по коду восстановления из письма. Тело ответа пустое.',
    }),
    ApiNoContentResponse({ description: 'Пароль изменён.' }),
    ApiBadRequestResponse({
      description:
        'Код восстановления недействителен или просрочен, либо ошибка валидации тела запроса.',
    }),
    ApiTooManyRequestsResponse({ description: 'Превышен лимит запросов.' }),
  );
}

export function ConfirmEmailDocs() {
  return applyDecorators(
    ApiOperation({
      summary: 'Подтверждение email',
      description: 'Подтверждает регистрацию по коду из письма (UUID v4).',
    }),
    ApiOkResponse({ description: 'Email успешно подтверждён.' }),
    ApiBadRequestResponse({
      description: 'Код уже использован, просрочен или имеет некорректный формат.',
    }),
    ApiNotFoundResponse({ description: 'Код подтверждения не найден.' }),
  );
}

export function GoogleUrlDocs() {
  return applyDecorators(
    ApiOperation({ summary: 'Получение ссылки на окно подтверждения Google' }),
    ApiOkResponse({ description: 'В теле ответа { url: *ссылка* }' }),
  );
}

export function GoogleLoginDocs() {
  return applyDecorators(
    ApiOperation({
      summary: 'Логин или регистрация по коду согласия пользователя от Google',
      description:
        'Принимает код согласия и создает пользователя, если такого email еще нет, потом выдает пару cookie access_token и refresh_token.',
    }),
    ApiOkResponse({ description: 'Успешный вход. В ответе Set-Cookie: access_token, refresh_token.' }),
    ApiUnauthorizedResponse({ description: 'Код согласия невалиден' }),
    ApiTooManyRequestsResponse({ description: 'Превышен лимит запросов.' }),
  );
}