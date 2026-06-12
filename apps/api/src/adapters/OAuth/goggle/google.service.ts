import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OAuth2Client } from 'google-auth-library';
import { GoogleTokenPayload } from '@/apps/api/src/adapters/OAuth/goggle/token-payload.dto';

@Injectable()
export class GoogleOAuthAdapter {
  private readonly client: OAuth2Client;

  constructor(private readonly config: ConfigService) {
    this.client = new OAuth2Client({
      clientId: this.config.getOrThrow('GOOGLE_CLIENT_ID'),
      clientSecret: this.config.getOrThrow('GOOGLE_CLIENT_SECRET'),
    });
  }

  getAuthUrl(): string {
    return this.client.generateAuthUrl({
      access_type: 'offline',
      prompt: 'consent',
      scope: ['openid', 'email', 'profile'],
    });
  }

  async exchangeCode(code: string): Promise<GoogleTokenPayload | null> {
    const { tokens } = await this.client.getToken(code);
    if (!tokens.id_token) {
      return null;
    }

    const ticket = await this.client.verifyIdToken({
      idToken: tokens.id_token,
      audience: this.config.getOrThrow('GOOGLE_CLIENT_ID'),
    });

    const payload = ticket.getPayload();
    if (!payload || !payload.sub || !payload.email_verified || !payload.email) {
      return null;
    }
    return payload as GoogleTokenPayload;
  }
}
