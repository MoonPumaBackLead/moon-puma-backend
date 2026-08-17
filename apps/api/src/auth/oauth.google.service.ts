import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersRepository } from '@/apps/api/src/users/users.repository';
import { GoogleOAuthAdapter } from '@/apps/api/src/adapters/OAuth/goggle/google.service';
import { CreateGoogleUserDto } from '@/apps/api/src/users/dto/create-google-user.dto';
import { AuthService } from '@/apps/api/src/auth/auth.service';
import { CookieData } from '@/apps/api/src/auth/cookie.factory';

@Injectable()
export class OAuthGoogleService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly googleService: GoogleOAuthAdapter,
    private readonly authService: AuthService
  ) {}

  async authorize(consentCode: string): Promise<CookieData[]> {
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
        login: info.given_name ?? info.name ?? info.family_name ?? info.email.split('@')[0]
      };
      const keepPass: boolean = user?.confirmationData?.isVerified ?? true; //TODO better naming
      user = await this.usersRepository.createGoogleProvider(user?.id, newUser);
      if (!keepPass) {
        await this.usersRepository.updatePassword(user.id, null);
        await this.authService.recoverPassword({ email: user.email });
      }
      // TODO убивать неподтвержденные аки через 1 час
    } else {
      if (user.googleAuthProvider!.email !== info.email) {
        await this.usersRepository.updateGoggleEmail(user.googleAuthProvider!.sub, info.email);
      }
    }

    return this.authService.initiateSession(user.id);
  }
}
