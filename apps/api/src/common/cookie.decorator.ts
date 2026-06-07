import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';

/**
 * Extracts cookies from the request.
 *
 * @example
 * // single cookie value
 * @Cookie('access_token') token: string
 *
 * // all cookies
 * @Cookie() cookies: Record<string, string>
 */
export const Cookie = createParamDecorator((key: string | undefined, ctx: ExecutionContext) => {
  const request = ctx.switchToHttp().getRequest<Request>();
  const cookies = request.cookies ?? {};
  return key ? cookies[key] : cookies;
});
