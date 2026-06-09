import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { RefreshTokenPayload } from '@/libs/shared-types/src/refresh-token-payload.interface';

@Injectable()
export class TokensFactory {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async genAccessToken(userId: string): Promise<string> {
    const tokenPayload = {
      userId,
    };

    return await this.jwtService.signAsync(tokenPayload, {
      secret: this.configService.getOrThrow('JWT_ACCESS_TOKEN_SECRET'),
      expiresIn: `${this.configService.getOrThrow('JWT_ACCESS_TOKEN_EXPIRATION_MINS')}Mins`,
    });
  }

  async genRefreshToken(userId: string, deviceId: string, tokenId: string): Promise<string> {
    const tokenPayload: RefreshTokenPayload = {
      userId,
      deviceId,
      tokenId,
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
}
