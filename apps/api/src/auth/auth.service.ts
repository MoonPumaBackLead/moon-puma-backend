import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException
} from '@nestjs/common';
import { UsersRepository } from '@/apps/api/src/users/users.repository';
import * as bcrypt from 'bcryptjs';
import { LoginDto } from '@/apps/api/src/auth/dto/login.dto';
import { RegisterDto } from '@/apps/api/src/auth/dto/register.dto';
import { RecoverPasswordDto } from '@/apps/api/src/auth/dto/recover-password.dto';
import { ChangePasswordDto } from '@/apps/api/src/auth/dto/change-password.dto';
import { MailerService } from '../adapters/mailer/mailer.service';
import { randomUUID as uuid } from 'crypto';
import { ConfirmationData } from '@/libs/prisma';
import { DateUtil } from '@/apps/api/src/common/utils/date.util';
import { CookieData, CookieFactory } from '@/apps/api/src/auth/cookie.factory';
import { JwtTokensService } from '@/apps/api/src/auth/jwt-tokens.service';
import { SessionsRepository } from '@/apps/api/src/auth/sessions.repository';

type AuthResponse = any;

@Injectable()
export class AuthService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly sessionsRepository: SessionsRepository,
    private readonly mailerService: MailerService,
    private readonly cookieService: CookieFactory,
    private readonly tokensService: JwtTokensService
  ) {}

  private async hashPassword(password: string) {
    return await bcrypt.hash(password, 10);
  }

  private async generateCredentials(userId: string, deviceId: string, tokenPairId: string): Promise<CookieData[]> {
    // генерим 2 токена
    const accessToken = await this.tokensService.genAccessToken(userId, tokenPairId);
    const refreshToken = await this.tokensService.genRefreshToken(userId, deviceId, tokenPairId);
    //генерим 2 куки
    const accessTokenCookie = this.cookieService.genAccessCoookie(accessToken);
    const refreshTokenCookie = this.cookieService.genRefreshCoookie(refreshToken);

    return [accessTokenCookie, refreshTokenCookie];
  }

  async initiateSession(userId: string): Promise<CookieData[]> {
    const deviceId = uuid();
    const tokenPairId = uuid();

    await this.sessionsRepository.createSession({
      deviceId,
      tokenPairId,
      user: { connect: { id: userId } }
    });

    return this.generateCredentials(userId, deviceId, tokenPairId);
  }

  async login({ email, password }: LoginDto): Promise<CookieData[]> {
    const user = await this.usersRepository.findByEmailOrLogin(email, email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    if (!user.confirmationData!.isVerified) {
      throw new UnauthorizedException('User is not yet verified');
    }
    if (!user.passwordHash) {
      throw new UnauthorizedException('Password is still not set, use password recovery to do so');
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.initiateSession(user.id);
  }

  async changePassword({ password, code }: ChangePasswordDto): Promise<void> {
    const confirmationData = await this.usersRepository.findConfirmationDataByRecoveryCode(code);
    if (!confirmationData?.userId || DateUtil.isExpired(confirmationData.recoveryExpiredAt)) {
      throw new BadRequestException('Invalid or expired recovery code');
    }
    const passwordHash = await this.hashPassword(password);
    await this.usersRepository.updatePassword(confirmationData.userId, passwordHash);
  }

  async logout(accessToken: string) {
    const { userId, tokenPairId } = await this.tokensService.verifyAndDecodeAccessToken(accessToken);

    const user = await this.usersRepository.findById(userId);
    if (!user) {
      throw new UnauthorizedException();
    }

    await this.sessionsRepository.deleteByTokenPairId(tokenPairId);
  }

  async logoutAll(accessToken: string) {
    const { userId } = await this.tokensService.verifyAndDecodeAccessToken(accessToken);

    const user = await this.usersRepository.findById(userId);
    if (!user) {
      throw new UnauthorizedException();
    }

    await this.sessionsRepository.deleteAllByUserId(userId);
  }

  async register({ username, password, email }: RegisterDto): Promise<AuthResponse> {
    const existing = await this.usersRepository.findByEmailOrLogin(email, username);
    if (
      (existing && existing.confirmationData!.isVerified) ||
      (existing && !existing.confirmationData!.isVerified && DateUtil.isExpired(existing.confirmationData!.expiredAt))
    ) {
      throw new ConflictException('Email or login already in use');
    }
    if (existing) {
    }
    const passwordHash = await this.hashPassword(password);
    const confirmationCode = uuid();
    const newUser = await this.usersRepository.createUser({
      login: username,
      email,
      passwordHash,
      confirmationCode,
      expiredAt: DateUtil.fromNowInHours(1)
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

  async refreshCredentials(refreshToken: string): Promise<CookieData[]> {
    const { userId, deviceId, tokenPairId } = await this.tokensService.verifyAndDecodeRefreshToken(refreshToken);

    const user = await this.usersRepository.findById(userId);
    if (!user) {
      throw new UnauthorizedException();
    }

    const newTokenPairId = uuid();
    try {
      await this.sessionsRepository.updateSession(tokenPairId, {
        tokenPairId: newTokenPairId,
        deviceId,
        user: { connect: { id: user.id } }
      });
    } catch (error) {
      throw new UnauthorizedException('Refresh token invalid or expired');
    }

    return await this.generateCredentials(user.id, deviceId, newTokenPairId);
  }
}
