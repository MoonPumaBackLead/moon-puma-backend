import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class TokensService {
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
    const tokenPayload = {
      userId,
      deviceId,
      tokenId,
    };

    return await this.jwtService.signAsync(tokenPayload, {
      secret: this.configService.getOrThrow('JWT_REFRESH_TOKEN_SECRET'),
      expiresIn: `${this.configService.getOrThrow('JWT_REFRESH_TOKEN_EXPIRATION_DAYS')}Days`,
    });
  }
}
