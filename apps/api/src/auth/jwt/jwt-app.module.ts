import { Module } from '@nestjs/common';
import { JwtTokensService } from '@/apps/api/src/auth/jwt/jwt-tokens.service';
import { JwtService } from '@nestjs/jwt';

@Module({
  providers: [JwtTokensService,JwtService],
  exports: [JwtTokensService]
})
export class JwtAppModule {}