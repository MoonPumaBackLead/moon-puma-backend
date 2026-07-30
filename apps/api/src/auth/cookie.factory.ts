import { Injectable } from '@nestjs/common';
import { DateUtil } from '@/apps/api/src/common/utils/date.util';
import { ConfigService } from '@nestjs/config';
import { CookieOptions } from 'express-serve-static-core';

export interface CookieData {
  name: string;
  val: string;
  options: CookieOptions;
}

@Injectable()
export class CookieFactory {
  constructor(private readonly configService: ConfigService) {}
  genAccessCoookie(token: string): CookieData {
    return {
      name: 'access_token',
      val: token,
      options: {
        sameSite: 'none',
        httpOnly: true,
        secure: true,
        domain: '.moonpuma.site',
        path: '/',
        maxAge: DateUtil.minutesToMilliseconds(this.configService.getOrThrow('JWT_ACCESS_TOKEN_EXPIRATION_MINS'))
      }
    };
  }

  genRefreshCoookie(token: string): CookieData {
    return {
      name: 'refresh_token',
      val: token,
      options: {
        sameSite: 'none',
        httpOnly: true,
        secure: true,
        domain: '.moonpuma.site',
        path: '/api/v1/auth/refresh-token',
        maxAge: DateUtil.daysToMilliseconds(this.configService.getOrThrow('JWT_REFRESH_TOKEN_EXPIRATION_DAYS'))
      }
    };
  }
}
