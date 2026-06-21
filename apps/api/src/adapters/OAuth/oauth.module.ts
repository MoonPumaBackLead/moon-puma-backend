import { Module } from '@nestjs/common';
import { GoogleOAuthAdapter } from '@/apps/api/src/adapters/OAuth/goggle/google.service';

@Module({
  imports: [],

  providers: [GoogleOAuthAdapter],

  exports: [GoogleOAuthAdapter],
})
export class OAuthModule {}
