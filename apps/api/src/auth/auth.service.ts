import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersRepository } from '@/apps/api/src/users/users.repository';
import * as bcrypt from 'bcryptjs';
import { LoginDto } from '@/apps/api/src/auth/dto/login.dto';
import { RegisterDto } from '@/apps/api/src/auth/dto/register.dto';
import { RecoverPasswordDto } from '@/apps/api/src/auth/dto/recover-password.dto';
import { ChangePasswordDto } from '@/apps/api/src/auth/dto/change-password.dto';
import { MailerService } from '../adapters/mailer/mailer.service';
import { v4 as uuid } from 'uuid';
import { ConfirmationData } from '@/libs/prisma';
import { DateUtil } from '@/apps/api/src/common/date.util';
import { CookieData, CookieService } from '@/apps/api/src/auth/cookie.service';
import { TokensService } from '@/apps/api/src/auth/tokens.service';

type AuthResponse = any;

@Injectable()
export class AuthService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly mailerService: MailerService,
    private readonly cookieService: CookieService,
    private readonly tokensService: TokensService,
  ) {}

  private async hashPassword(password: string) {
    return await bcrypt.hash(password, 10);
  }

  async login({ email, password }: LoginDto): Promise<CookieData[]> {
    const user = await this.usersRepository.findByEmailOrLogin(email, email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const deviceId = uuid();
    const tokenId = uuid();

    // генерим 2 токена
    const accessToken = await this.tokensService.genAccessToken(user.id);
    const refreshToken = await this.tokensService.genRefreshToken(user.id, deviceId, tokenId);
    //генерим 2 куки
    const acccessTokenCookie = this.cookieService.genAccessCoookie(accessToken);
    const refreshTokenCookie = this.cookieService.genRefreshCoookie(accessToken);

    return [acccessTokenCookie, refreshTokenCookie];

    // return buildAuthResponse(user, this.jwtService);
  }

  async changePassword({ password, code }: ChangePasswordDto): Promise<void> {
    const confirmationData = await this.usersRepository.findConfirmationDataByRecoveryCode(code);
    if (!confirmationData?.userId || DateUtil.isExpired(confirmationData.recoveryExpiredAt)) {
      throw new BadRequestException('Invalid or expired recovery code');
    }
    const passwordHash = await this.hashPassword(password);
    await this.usersRepository.updatePassword(confirmationData.userId, passwordHash);
  }

  async register({ username, password, email }: RegisterDto): Promise<AuthResponse> {
    const existing = await this.usersRepository.findByEmailOrLogin(email, username);
    if (existing) {
      throw new ConflictException('Email or login already in use');
    }
    const passwordHash = await this.hashPassword(password);
    const confirmationCode = uuid();
    const newUser = await this.usersRepository.createUser({
      login: username,
      email,
      passwordHash,
      confirmationCode,
      expiredAt: DateUtil.fromNowInDays(1),
    });
    await this.mailerService.sendEmailWithConfirmationLink(newUser.email, confirmationCode);
  }

  async confirm(code: string): Promise<void> {
    const confData: ConfirmationData | null = await this.usersRepository.findConfirmationData(code);
    if (!confData) {
      throw new NotFoundException('No such code');
    }
    if (confData.isVerified) {
      throw new BadRequestException('Already confirmed');
    }
    if (DateUtil.isExpired(confData.expiredAt)) {
      throw new BadRequestException('Code expired');
    }
    await this.usersRepository.setToConfirmed(confData.userId!);
  }

  async recoverPassword({ email }: RecoverPasswordDto): Promise<void> {
    const code = uuid();
    const expiredData = DateUtil.fromNowInHours(1);
    await this.usersRepository.updateRecoveryCode(email, code, expiredData);
    await this.mailerService.sendRecoveryPasswordLink(email, code, '/rec-password');
  }
}
