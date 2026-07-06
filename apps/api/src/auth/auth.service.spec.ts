import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, ConflictException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { AuthService } from '@/apps/api/src/auth/auth.service';
import { UsersRepository } from '@/apps/api/src/users/users.repository';
import { SessionsRepository } from '@/apps/api/src/auth/sessions.repository';
import { MailerService } from '../adapters/mailer/mailer.service';
import { CookieFactory } from '@/apps/api/src/auth/cookie.factory';
import { JwtTokensService } from '@/apps/api/src/auth/jwt-tokens.service';

describe('AuthService', () => {
  let authService: AuthService;

  const usersRepository = {
    findByEmailOrLogin: jest.fn(),
    findById: jest.fn(),
    createUser: jest.fn(),
    updatePassword: jest.fn(),
    findConfirmationData: jest.fn(),
    findConfirmationDataByRecoveryCode: jest.fn(),
    updateRecoveryCode: jest.fn(),
    setToConfirmed: jest.fn(),
  };

  const sessionsRepository = {
    createSession: jest.fn(),
    updateSession: jest.fn(),
    deleteByTokenPairId: jest.fn(),
    deleteAllByUserId: jest.fn(),
  };

  const mailerService = {
    sendEmailWithConfirmationLink: jest.fn(),
    sendRecoveryPasswordLink: jest.fn(),
  };

  const cookieService = {
    genAccessCoookie: jest.fn(),
    genRefreshCoookie: jest.fn(),
  };

  const tokensService = {
    genAccessToken: jest.fn(),
    genRefreshToken: jest.fn(),
    verifyAndDecodeAccessToken: jest.fn(),
    verifyAndDecodeRefreshToken: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersRepository, useValue: usersRepository },
        { provide: SessionsRepository, useValue: sessionsRepository },
        { provide: MailerService, useValue: mailerService },
        { provide: CookieFactory, useValue: cookieService },
        { provide: JwtTokensService, useValue: tokensService },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);

    jest.clearAllMocks();
  });

  describe('login', () => {
    it('should throw if user not found', async () => {
      usersRepository.findByEmailOrLogin.mockResolvedValue(null);

      await expect(
        authService.login({
          email: 'test@test.com',
          password: '123456',
          recaptchaValue: '',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw if password not set', async () => {
      usersRepository.findByEmailOrLogin.mockResolvedValue({
        id: '1',
        passwordHash: null,
      });

      await expect(
        authService.login({
          email: 'test@test.com',
          password: '123456',
          recaptchaValue: '',
        }),
      ).rejects.toThrow('Password is still not set, use password recovery to do so');
    });

    it('should throw if password invalid', async () => {
      usersRepository.findByEmailOrLogin.mockResolvedValue({
        id: '1',
        passwordHash: await bcrypt.hash('correct-password', 10),
      });

      await expect(
        authService.login({
          email: 'test@test.com',
          password: 'wrong-password',
          recaptchaValue: '',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should login successfully', async () => {
      const hash = await bcrypt.hash('123456', 10);

      usersRepository.findByEmailOrLogin.mockResolvedValue({
        id: 'user-id',
        passwordHash: hash,
      });

      sessionsRepository.createSession.mockResolvedValue({});

      tokensService.genAccessToken.mockResolvedValue('access');
      tokensService.genRefreshToken.mockResolvedValue('refresh');

      cookieService.genAccessCoookie.mockReturnValue({ name: 'a' });
      cookieService.genRefreshCoookie.mockReturnValue({ name: 'r' });

      const result = await authService.login({
        email: 'test@test.com',
        password: '123456',
        recaptchaValue: '',
      });

      expect(result).toHaveLength(2);
    });
  });

  describe('register', () => {
    it('should throw if user already exists', async () => {
      usersRepository.findByEmailOrLogin.mockResolvedValue({
        id: '1',
      });

      await expect(
        authService.register({
          username: 'user',
          email: 'test@test.com',
          password: '123456',
          passwordConfirmation: '123456',
        }),
      ).rejects.toThrow(ConflictException);
    });

    it('should register user', async () => {
      usersRepository.findByEmailOrLogin.mockResolvedValue(null);

      usersRepository.createUser.mockResolvedValue({
        id: '1',
        email: 'test@test.com',
      });

      await authService.register({
        username: 'user',
        email: 'test@test.com',
        password: '123456',
        passwordConfirmation: '123456',
      });

      expect(usersRepository.createUser).toHaveBeenCalled();
      expect(mailerService.sendEmailWithConfirmationLink).toHaveBeenCalled();
    });
  });

  describe('confirm', () => {
    it('should throw if code not found', async () => {
      usersRepository.findConfirmationData.mockResolvedValue(null);

      await expect(authService.confirm('code')).rejects.toThrow(NotFoundException);
    });

    it('should throw if already verified', async () => {
      usersRepository.findConfirmationData.mockResolvedValue({
        isVerified: true,
      });

      await expect(authService.confirm('code')).rejects.toThrow(BadRequestException);
    });

    it('should throw if code expired', async () => {
      usersRepository.findConfirmationData.mockResolvedValue({
        userId: '1',
        isVerified: false,
        expiredAt: new Date(0),
      });

      await expect(authService.confirm('code')).rejects.toThrow(BadRequestException);
    });

    it('should confirm user', async () => {
      usersRepository.findConfirmationData.mockResolvedValue({
        userId: '1',
        isVerified: false,
        expiredAt: new Date(Date.now() + 100000),
      });

      await authService.confirm('code');

      expect(usersRepository.setToConfirmed).toHaveBeenCalledWith('1');
    });
  });

  describe('recoverPassword', () => {
    it('should create recovery code and send email', async () => {
      await authService.recoverPassword({
        email: 'test@test.com',
      });

      expect(usersRepository.updateRecoveryCode).toHaveBeenCalled();
      expect(mailerService.sendRecoveryPasswordLink).toHaveBeenCalled();
    });
  });

  describe('changePassword', () => {
    it('should throw if recovery code invalid', async () => {
      usersRepository.findConfirmationDataByRecoveryCode.mockResolvedValue(null);

      await expect(
        authService.changePassword({
          code: '123',
          password: '123456',
          confirmPassword: '123456',
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw if recovery code expired', async () => {
      usersRepository.findConfirmationDataByRecoveryCode.mockResolvedValue({
        userId: '1',
        recoveryExpiredAt: new Date(0),
      });

      await expect(
        authService.changePassword({
          code: '123',
          password: '123456',
          confirmPassword: '123456',
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should update password', async () => {
      usersRepository.findConfirmationDataByRecoveryCode.mockResolvedValue({
        userId: '1',
        recoveryExpiredAt: new Date(Date.now() + 100000),
      });

      await authService.changePassword({
        code: '123',
        password: '123456',
        confirmPassword: '123456',
      });

      expect(usersRepository.updatePassword).toHaveBeenCalled();
    });
  });

  describe('logout', () => {
    it('should throw if user does not exist', async () => {
      tokensService.verifyAndDecodeAccessToken.mockResolvedValue({
        userId: '1',
        tokenPairId: 'pair',
      });

      usersRepository.findById.mockResolvedValue(null);

      await expect(authService.logout('token')).rejects.toThrow(UnauthorizedException);
    });

    it('should logout', async () => {
      tokensService.verifyAndDecodeAccessToken.mockResolvedValue({
        userId: '1',
        tokenPairId: 'pair',
      });

      usersRepository.findById.mockResolvedValue({
        id: '1',
      });

      await authService.logout('token');

      expect(sessionsRepository.deleteByTokenPairId).toHaveBeenCalledWith('pair');
    });
  });

  describe('logoutAll', () => {
    it('should throw if user does not exist', async () => {
      tokensService.verifyAndDecodeAccessToken.mockResolvedValue({
        userId: '1',
      });

      usersRepository.findById.mockResolvedValue(null);

      await expect(authService.logoutAll('token')).rejects.toThrow(UnauthorizedException);
    });

    it('should logout all sessions', async () => {
      tokensService.verifyAndDecodeAccessToken.mockResolvedValue({
        userId: '1',
      });

      usersRepository.findById.mockResolvedValue({
        id: '1',
      });

      await authService.logoutAll('token');

      expect(sessionsRepository.deleteAllByUserId).toHaveBeenCalledWith('1');
    });
  });

  describe('refreshCredentials', () => {
    it('should throw if user does not exist', async () => {
      tokensService.verifyAndDecodeRefreshToken.mockResolvedValue({
        userId: '1',
        deviceId: 'd1',
        tokenPairId: 'pair',
      });

      usersRepository.findById.mockResolvedValue(null);

      await expect(authService.refreshCredentials('token')).rejects.toThrow(UnauthorizedException);
    });

    it('should throw if session update failed', async () => {
      tokensService.verifyAndDecodeRefreshToken.mockResolvedValue({
        userId: '1',
        deviceId: 'd1',
        tokenPairId: 'pair',
      });

      usersRepository.findById.mockResolvedValue({
        id: '1',
      });

      sessionsRepository.updateSession.mockRejectedValue(new Error());

      await expect(authService.refreshCredentials('token')).rejects.toThrow('Refresh token invalid or expired');
    });

    it('should refresh credentials', async () => {
      tokensService.verifyAndDecodeRefreshToken.mockResolvedValue({
        userId: '1',
        deviceId: 'd1',
        tokenPairId: 'pair',
      });

      usersRepository.findById.mockResolvedValue({
        id: '1',
      });

      sessionsRepository.updateSession.mockResolvedValue({});

      tokensService.genAccessToken.mockResolvedValue('access');
      tokensService.genRefreshToken.mockResolvedValue('refresh');

      cookieService.genAccessCoookie.mockReturnValue({
        name: 'a',
      });

      cookieService.genRefreshCoookie.mockReturnValue({
        name: 'r',
      });

      const result = await authService.refreshCredentials('token');

      expect(result).toHaveLength(2);
    });
  });
});
