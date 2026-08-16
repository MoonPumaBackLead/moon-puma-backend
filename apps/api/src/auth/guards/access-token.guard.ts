import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Request } from 'express';
import { SessionsRepository } from '@/apps/api/src/auth/sessions.repository';
import { JwtTokensService } from '@/apps/api/src/auth/jwt/jwt-tokens.service';

@Injectable()
export class AccessTokenGuard implements CanActivate {
  constructor(
    private readonly sessionsRepository: SessionsRepository,
    private readonly jwtTokensService: JwtTokensService
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractToken(request);

    const { userId, tokenPairId } = await this.jwtTokensService.verifyAndDecodeAccessToken(token!);

    await this.checkTokenPair(tokenPairId);
    request.user = { id: userId };
    return true;
  }

  private extractToken(request: Request): string | undefined {
    const token = (request.cookies as Record<string, string> | undefined)?.access_token;

    if (!token) {
      throw new UnauthorizedException('Access token is missing');
    }

    return token;
  }

  private async checkTokenPair(tokenPairId: string) {
    const session = await this.sessionsRepository.findByTokenPairId(tokenPairId);
    if (!session) {
      throw new UnauthorizedException('session does not exist');
    }
  }
}
