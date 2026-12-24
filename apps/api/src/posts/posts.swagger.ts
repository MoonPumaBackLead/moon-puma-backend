import { applyDecorators } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConsumes,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Auth } from '@/apps/api/src/auth/decorators/auth.decorator';
import { MAX_IMAGES_PER_POST } from '@/apps/api/src/posts/pipes/upload-photos-for-post.pipe';

const postResponseSchema = {
  type: 'object',
  properties: {
    id: { type: 'string', format: 'uuid' },
    userId: { type: 'string', format: 'uuid' },
    description: { type: 'string' },
    imageUrls: { type: 'array', items: { type: 'string' } },
    createdAt: { type: 'string', format: 'date-time' },
    updatedAt: { type: 'string', format: 'date-time' },
  },
} as const;

export function GetPostsDocs() {
  return applyDecorators(
    ApiOperation({
      summary: 'Получение всех постов',
      description: 'Выдает 4 (по умолчанию) последних глобально созданных поста.',
    }),
    ApiQuery({ name: 'page' }),
    ApiOkResponse({ description: 'Возвращает список постов с пагинацией.' }),
  );
}

export function GetPostDocs() {
  return applyDecorators(
    ApiOperation({
      summary: 'Получение поста',
      description: 'Получение поста по его id.',
    }),
    ApiParam({ name: 'id', format: 'uuid', description: 'Идентификатор поста' }),
    ApiOkResponse({ description: 'В ответе сущность поста.' }),
    ApiBadRequestResponse({ description: 'Некорректный id.' }),
    ApiNotFoundResponse({ description: 'Пост не найден.' }),
  );
}

export function CreatePostDocs() {
  return applyDecorators(
    ApiCookieAuth('access_token'),
    ApiOperation({
      summary: 'Создание поста',
      description: `Загружает от 1 до ${MAX_IMAGES_PER_POST} картинок (JPEG/PNG, до 20 МБ каждая) в хранилище и создаёт пост для текущего пользователя. Картинки передаются в повторяющемся поле \`files\`.`,
    }),
    ApiConsumes('multipart/form-data'),
    ApiBody({
      schema: {
        type: 'object',
        required: ['files', 'description'],
        properties: {
          files: {
            type: 'array',
            maxItems: MAX_IMAGES_PER_POST,
            items: { type: 'string', format: 'binary' },
            description: `Картинки поста (JPEG/PNG, до 20 МБ каждая, максимум ${MAX_IMAGES_PER_POST} шт.)`,
          },
          description: {
            type: 'string',
            minLength: 1,
            maxLength: 500,
            description: 'Описание поста',
          },
        },
      },
    }),
    ApiCreatedResponse({ description: 'Пост создан.', schema: postResponseSchema }),
    ApiBadRequestResponse({
      description: `Файлы отсутствуют, их больше ${MAX_IMAGES_PER_POST}, неверный формат/размер или ошибка валидации описания.`,
    }),
    ApiUnauthorizedResponse({ description: 'Отсутствует или недействителен access_token.' }),
    Auth(),
  );
}

export function UpdatePostDocs() {
  return applyDecorators(
    ApiCookieAuth('access_token'),
    ApiOperation({
      summary: 'Редактирование поста',
      description: 'Обновляет описание своего поста. Возвращает обновлённый пост.',
    }),
    ApiParam({ name: 'id', format: 'uuid', description: 'Идентификатор поста' }),
    ApiOkResponse({ description: 'Пост обновлён.', schema: postResponseSchema }),
    ApiBadRequestResponse({ description: 'Некорректный id или ошибка валидации описания.' }),
    ApiUnauthorizedResponse({ description: 'Отсутствует или недействителен access_token.' }),
    ApiForbiddenResponse({ description: 'Пост принадлежит другому пользователю.' }),
    ApiNotFoundResponse({ description: 'Пост не найден.' }),
    Auth(),
  );
}

export function DeletePostDocs() {
  return applyDecorators(
    ApiCookieAuth('access_token'),
    ApiOperation({
      summary: 'Удаление поста',
      description: 'Удаляет свой пост и его картинку из хранилища. Тело ответа пустое.',
    }),
    ApiParam({ name: 'id', format: 'uuid', description: 'Идентификатор поста' }),
    ApiNoContentResponse({ description: 'Пост удалён.' }),
    ApiBadRequestResponse({ description: 'Некорректный id.' }),
    ApiUnauthorizedResponse({ description: 'Отсутствует или недействителен access_token.' }),
    ApiForbiddenResponse({ description: 'Пост принадлежит другому пользователю.' }),
    ApiNotFoundResponse({ description: 'Пост не найден.' }),
    Auth(),
  );
}