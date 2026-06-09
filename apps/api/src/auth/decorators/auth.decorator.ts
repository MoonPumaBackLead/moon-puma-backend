import { applyDecorators, UseGuards } from '@nestjs/common';
import { AccessTokenGuard } from '@/apps/api/src/auth/guards/access-token.guard';

/**
 * Защищает роут проверкой access-токена.
 * Токен берётся из cookie `access_token` или заголовка `Authorization: Bearer <token>`.
 * После успешной проверки в `request.user` кладётся {@link AuthUser},
 * который можно получить через `@CurrentUser()`.
 *
 * @example
 * @Auth()
 * @Get('me')
 * me(@CurrentUser() user: AuthUser) {
 *   return user;
 * }
 */
export function Auth() {
  return applyDecorators(UseGuards(AccessTokenGuard));
}
