import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import type { AccessTokenPayload } from '@/libs/shared-types';
import { RefreshTokenPayload } from '@/libs/shared-types/src/refresh-token-payload.interface';

@Injectable()
export class JwtTokensService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async genAccessToken(userId: string, tokenPairId: string): Promise<string> {
    const tokenPayload = {
      userId,
      tokenPairId,
    };

    return await this.jwtService.signAsync(tokenPayload, {
      secret: this.configService.getOrThrow('JWT_ACCESS_TOKEN_SECRET'),
      expiresIn: `${this.configService.getOrThrow('JWT_ACCESS_TOKEN_EXPIRATION_MINS')}Mins`,
    });
  }

  async genRefreshToken(userId: string, deviceId: string, tokenPairId: string): Promise<string> {
    const tokenPayload: RefreshTokenPayload = {
      userId,
      deviceId,
      tokenPairId,
    };

    return await this.jwtService.signAsync(tokenPayload, {
      secret: this.configService.getOrThrow('JWT_REFRESH_TOKEN_SECRET'),
      expiresIn: `${this.configService.getOrThrow('JWT_REFRESH_TOKEN_EXPIRATION_DAYS')}Days`,
    });
  }

  async verifyAndDecodeRefreshToken(refreshToken: string): Promise<RefreshTokenPayload> {
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token is missing');
    }

    try {
      return await this.jwtService.verifyAsync<RefreshTokenPayload>(refreshToken, {
        secret: this.configService.getOrThrow('JWT_REFRESH_TOKEN_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  async verifyAndDecodeAccessToken(accessToken: string): Promise<AccessTokenPayload> {
    if (!accessToken) {
      throw new UnauthorizedException('Access token is missing');
    }

    try {
      return await this.jwtService.verifyAsync<AccessTokenPayload>(accessToken, {
        secret: this.configService.getOrThrow('JWT_ACCESS_TOKEN_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired access token');
    }
  }
}
