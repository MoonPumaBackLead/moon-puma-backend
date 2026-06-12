import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersRepository } from '@/apps/api/src/users/users.repository';
import { buildAuthResponse } from '@/apps/api/src/auth/utils/build-auth-response';
import { GoogleOAuthAdapter } from '@/apps/api/src/adapters/OAuth/goggle/google.service';
import { CreateGoogleUserDto } from '@/apps/api/src/users/dto/create-google-user.dto';
import { AuthResponse } from '@/apps/api/src/auth/auth.service';

@Injectable()
export class OAuthGoogleService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usersRepository: UsersRepository,
    private readonly googleService: GoogleOAuthAdapter,
  ) {}

  async authorize(consentCode: string): Promise<AuthResponse> {
    const info = await this.googleService.exchangeCode(consentCode);
    if (!info) {
      throw new UnauthorizedException();
    }

    let user = await this.usersRepository.findByGoogleId(info.sub);
    if (!user) {
      user = await this.usersRepository.findByEmailWithGoogle(info.email);
      const newUser: CreateGoogleUserDto = {
        sub: info.sub,
        email: info.email,
        login: info.given_name ?? info.name ?? info.family_name ?? info.email.split('@')[0],
      };
      user = await this.usersRepository.createGoogleProvider(user?.id, newUser);
    } else {
      if (user.goggleAuthProvider!.email !== info.email) {
        await this.usersRepository.updateGoggleEmail(user.goggleAuthProvider!.sub, info.email);
      }
    }

    return buildAuthResponse(user, this.jwtService);
  }
}
