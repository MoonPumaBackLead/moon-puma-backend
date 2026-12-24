import { applyDecorators } from '@nestjs/common';
import { ApiCookieAuth, ApiOkResponse, ApiOperation, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { Auth } from '@/apps/api/src/auth/decorators/auth.decorator';

function PayForSubDocs() {
  return applyDecorators(
    ApiCookieAuth('access_token'),
    ApiOperation({
      summary: 'Запросить оплату подписки',
      description: 'Создает платежную сессию и возвращает URL для оплаты.'
    }),
    ApiOkResponse({
      description: 'URL для оплаты',
      schema: { type: 'string' }
    }),
    ApiUnauthorizedResponse({ description: 'Отсутствует или недействителен access_token.' }),
    Auth()
  );
}

export { PayForSubDocs };
