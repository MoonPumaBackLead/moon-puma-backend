import { Module } from '@nestjs/common';
import { GoogleOAuthAdapter } from '@/apps/api/src/adapters/OAuth/goggle/google.service';

//TODO может в auth модуль унести, в отдельную папку- модуль и туда же положить oauth.google.service.ts?
@Module({
  providers: [GoogleOAuthAdapter],
  exports: [GoogleOAuthAdapter]
})
export class OAuthModule {}
