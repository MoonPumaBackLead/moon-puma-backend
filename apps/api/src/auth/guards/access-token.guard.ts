import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import type { AccessTokenPayload, AuthUser } from '@/libs/shared-types';
import { UsersRepository } from '../../users/users.repository';
import { SessionsRepository } from '@/apps/api/src/auth/sessions.repository';
import { DateUtil } from '@/apps/api/src/common/date.util';

@Injectable()
export class AccessTokenGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly usersRepository: UsersRepository,
    private readonly sessionsRepository: SessionsRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractToken(request);

    if (!token) {
      throw new UnauthorizedException('Access token is missing');
    }

    let payload: AccessTokenPayload;
    try {
      payload = await this.jwtService.verifyAsync<AccessTokenPayload>(token, {
        secret: this.configService.getOrThrow('JWT_ACCESS_TOKEN_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired access token');
    }

    const { iat, userId } = payload;

    const expiredData = await this.sessionsRepository.getExpiredDataByUserId(userId);

    if (expiredData?.logoutTimeStamp) {
      const issuedTokenDate = new Date(iat! * 1000);
      const expiredTokenDate = new Date(expiredData.logoutTimeStamp);

      // if (DateUtil.isAfter(issuedTokenDate, expiredTokenDate)) {

      console.log('issuedTokenDate', issuedTokenDate);
      console.log('expiredTokenDate', expiredTokenDate);

      if (DateUtil.isAfter(expiredTokenDate, issuedTokenDate)) {
        throw new UnauthorizedException('all tokens expired');
      }
    }

    const user = await this.usersRepository.findById(userId);
    if (!user) {
      throw new UnauthorizedException();
    }

    const authUser: AuthUser = { id: user.id, email: user.email };
    request.user = authUser;

    return true;
  }

  private extractToken(request: Request): string | undefined {
    const fromCookie = (request.cookies as Record<string, string> | undefined)?.access_token;
    if (fromCookie) {
      return fromCookie;
    }

    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
