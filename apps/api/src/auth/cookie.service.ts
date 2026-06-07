import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { buildAuthResponse } from '@/apps/api/src/auth/utils/build-auth-response';
import { UsersRepository } from '@/apps/api/src/users/users.repository';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from '@/apps/api/src/auth/dto/login.dto';
import { RegisterDto } from '@/apps/api/src/auth/dto/register.dto';
import { RecoverPasswordDto } from '@/apps/api/src/auth/dto/recover-password.dto';
import { ChangePasswordDto } from '@/apps/api/src/auth/dto/change-password.dto';
import { MailerService } from '../adapters/mailer/mailer.service';
import { v4 as uuid } from 'uuid';
import { ConfirmationData } from '@/libs/prisma';
import { DateUtil } from '@/apps/api/src/common/date.util';
import { ConfigService } from '@nestjs/config';
import type { StringValue } from 'ms';
import { CookieOptions } from 'express-serve-static-core';
import { JwtSignOptions } from '@nestjs/jwt/dist/interfaces';

//Максим
// сгенерить код подтверждения
// сохранить в бд
// отправить на почту
// пройти по ссылке -> если не expired то подтвердили юзера
// дернуть ендпоинт и подтвердить юзера

// Влад
// дергает ручку чтобы скиинуть код -> улетает письмо на почту согласно введеному емайлу
// на мыло прилетело письмо с кодом
// дергает ручку присылает код и новый пароль //Максим

//     // сгенерить код подтверждения
//     // сохранить в бд
//     // отправить на почту
//     // пройти по ссылке -> если не expired то подтвердили юзера
//     // дернуть ендпоинт и подтвердить юзера
//
//
//     // Влад
//     // дергает ручку чтобы скиинуть код -> улетает письмо на почту согласно введеному емайлу
//     // на мыло прилетело письмо с кодом
//     // дергает ручку присылает код и новый пароль

// логин флоу
// нужно отдавать 2 токена
// нам нужно хранить текущие, так как у нас мультидевайсность/где будем хранить токены/сессии(почитаем про redis)
// нужен ендпинт для refresh-token который нам отдаст новую пару токенов

// вопросы
// где и как передает токены(куки, или в теле ответа)

// access token - летает со всеми запросами или почти со всеми
// refresh token - летает толькл на ендпоинт refresh-token

export interface CookieData {
  name: string;
  val: string;
  options: CookieOptions;
}

@Injectable()
export class CookieService {
  constructor(private readonly configService: ConfigService) {}
  genAccessCoookie(token: string): CookieData {
    return {
      name: 'access_token',
      val: token,
      options: {
        httpOnly: true,
        secure: true,
        path: '/',
        maxAge: DateUtil.minutesToMilliseconds(
          this.configService.getOrThrow('JWT_ACCESS_TOKEN_EXPIRATION_MINS'),
        ),
      },
    };
  }

  genRefreshCoookie(token: string): CookieData {
    return {
      name: 'refresh_token',
      val: token,
      options: {
        httpOnly: true,
        secure: true,
        path: '/api/v1/auth/refresh-token',
        maxAge: DateUtil.daysToMilliseconds(
          this.configService.getOrThrow('JWT_REFRESH_TOKEN_EXPIRATION_DAYS'),
        ),
      },
    };
  }
}
