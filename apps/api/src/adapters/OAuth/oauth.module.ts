import { Module } from '@nestjs/common';
import { GoogleOAuthAdapter } from '@/apps/api/src/adapters/OAuth/goggle/google.service';
import { ConfigService } from '@nestjs/config';

@Module({
  imports: [ConfigService],

  providers: [GoogleOAuthAdapter],

  exports: [GoogleOAuthAdapter],
})
export class OAuthModule {}
