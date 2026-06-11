import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Request } from 'express';
import type { AuthUser } from '@/libs/shared-types';
import { UsersRepository } from '../../users/users.repository';
import { SessionsRepository } from '@/apps/api/src/auth/sessions.repository';
import { DateUtil } from '@/apps/api/src/common/utils/date.util';
import { JwtTokensService } from '@/apps/api/src/auth/jwt-tokens.service';

@Injectable()
export class AccessTokenGuard implements CanActivate {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly sessionsRepository: SessionsRepository,
    private readonly jwtTokensService: JwtTokensService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractToken(request);

    const { iat, userId, tokenPairId } = await this.jwtTokensService.verifyAndDecodeAccessToken(token!);

    // возможно лишнее, после добавления tokenPairId в access token проверка ниже проверят валидность сессии(запись в БД)
    // await this.checkBlackList(userId, iat!);

    // эта проверка обязательная, в сессиях лежит tokenPairId, отсутствие записи сразу инвалидирует access и refresh token
    await this.checkTokenPair(tokenPairId);

    //здесь на подумать, может запрос к БД за юзером лишний, хотя все защищенные ендпоинты так или иначе требуют
    //данных юзера + возможно здесь потребуется проверка, подтвержден ли юзер(письмо на почту)
    const user = await this.checkUser(userId);
    const authUser: AuthUser = { id: user.id, email: user.email };
    request.user = authUser;

    return true;
  }

  private extractToken(request: Request): string | undefined {
    const token = (request.cookies as Record<string, string> | undefined)?.access_token;

    if (!token) {
      throw new UnauthorizedException('Access token is missing');
    }

    return token;
  }

  // после ревью возможно удалить этот метод, и весь код, который его использует,
  // блеклист возможно не нужен так как в сессиях лежит tokenPairId на который
  // будем смотреть при проверке access токена, так и при проверке рефреш токена
  private async checkBlackList(userId: string, iat: number) {
    const expiredData = await this.sessionsRepository.getExpiredDataByUserId(userId);
    if (expiredData?.logoutTimeStamp) {
      const issuedTokenDate = new Date(iat * 1000);
      const expiredTokenDate = new Date(expiredData.logoutTimeStamp);

      if (DateUtil.isAfter(expiredTokenDate, issuedTokenDate)) {
        throw new UnauthorizedException('all tokens expired');
      }
    }
  }

  private async checkTokenPair(tokenPairId: string) {
    const session = await this.sessionsRepository.findByTokenPairId(tokenPairId);
    if (!session) {
      throw new UnauthorizedException('session does not exist');
    }
  }

  private async checkUser(userId: string) {
    const user = await this.usersRepository.findById(userId);
    if (!user) {
      throw new UnauthorizedException();
    }
    return user;
  }
}
