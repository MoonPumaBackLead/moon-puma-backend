import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';
import type { AuthUser } from '@/libs/shared-types';

/**
 * Extracts the authenticated user (populated by JwtStrategy) from the request.
 * Use only on routes protected by JwtAuthGuard.
 *
 * @example
 * // whole user
 * @CurrentUser() user: AuthUser
 *
 * // single field
 * @CurrentUser('id') userId: string
 */
export const CurrentUser = createParamDecorator((key: keyof AuthUser | undefined, ctx: ExecutionContext) => {
  const request = ctx.switchToHttp().getRequest<Request & { user?: AuthUser }>();
  const user = request.user;
  return key && user ? user[key] : user;
});
