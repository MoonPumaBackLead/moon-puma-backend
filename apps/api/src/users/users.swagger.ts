import { applyDecorators } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCookieAuth,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Auth } from '@/apps/api/src/auth/decorators/auth.decorator';
import { ProfileType } from '@/libs/prisma';

const profileResponseSchema = {
  type: 'object',
  properties: {
    userId: { type: 'string', format: 'uuid' },
    login: { type: 'string' },
    email: { type: 'string', format: 'isEmail' },
    firstName: { type: 'string', nullable: true },
    lastName: { type: 'string', nullable: true },
    birthDate: { type: 'string', format: 'date-time', nullable: true },
    country: { type: 'string', nullable: true },
    city: { type: 'string', nullable: true },
    description: { type: 'string', nullable: true },
    avatarLink: { type: 'string', nullable: true },
    subscriptionTier: { type: 'string', enum: Object.values(ProfileType), nullable: true },
    subscriptionExpiresAt: { type: 'string', format: 'date-time', nullable: true },
  },
} as const;

export function MeDocs() {
  return applyDecorators(
    ApiCookieAuth('access_token'),
    ApiOperation({
      summary: 'Профиль текущего пользователя',
      description: 'Возвращает данные авторизованного пользователя по access_token.',
    }),
    ApiOkResponse({
      description: 'Данные текущего пользователя.',
      schema: profileResponseSchema,
    }),
    ApiUnauthorizedResponse({ description: 'Отсутствует или недействителен access_token.' }),
    Auth(),
  );
}

export function GetProfileDocs() {
  return applyDecorators(
    ApiOperation({
      summary: 'Профиль выбранного пользователя',
      description: 'Возвращает данные пользователя по ID из параметров.',
    }),
    ApiParam({ name: 'userId' }),
    ApiOkResponse({
      description: 'Данные пользователя.',
      schema: profileResponseSchema,
    }),
    ApiBadRequestResponse({ description: 'Неверный формат userId.' }),
    ApiNotFoundResponse({ description: 'Пользователь с предоставленным ID не найден.' }),
  );
}

export function GetUserPostsDocs() {
  return applyDecorators(
    ApiOperation({
      summary: 'Получение постов выбранного пользователя',
      description: 'Выдает 8 (по умолчанию) постов, принадлежащих пользователю с ID из URL.',
    }),
    ApiParam({ name: 'userId' }),
    ApiQuery({ name: 'page' }),
    ApiOkResponse({ description: 'Возвращает список постов с пагинацией.' }),
  );
}