import { AuthService } from '@/apps/api/src/auth/auth.service';
import { Test, TestingModule } from '@nestjs/testing';
import { UsersRepository } from '@/apps/api/src/users/users.repository';
import { OAuthGoogleService } from '@/apps/api/src/auth/oauth.google.service';
import { GoogleOAuthAdapter } from '@/apps/api/src/adapters/OAuth/goggle/google.service';
import { UnauthorizedException } from '@nestjs/common';

describe('AuthService', () => {
  let oauthGoogleService: OAuthGoogleService;

  const usersRepository = {
    findByGoogleId: jest.fn(),
    findByEmailWithGoogle: jest.fn(),
    createGoogleProvider: jest.fn(),
    updateGoggleEmail: jest.fn(),
  };
  const googleService = { exchangeCode: jest.fn() };
  const authService = { initiateSession: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OAuthGoogleService,
        { provide: UsersRepository, useValue: usersRepository },
        { provide: GoogleOAuthAdapter, useValue: googleService },
        { provide: AuthService, useValue: authService },
      ],
    }).compile();
    oauthGoogleService = module.get<OAuthGoogleService>(OAuthGoogleService);
    jest.clearAllMocks();
  });

  describe('authorize', () => {
    it('should throw if google exchange failed', async () => {
      googleService.exchangeCode.mockResolvedValue(null);

      await expect(oauthGoogleService.authorize('consent-code')).rejects.toThrow(UnauthorizedException);
    });

    it('should create new user if google account and email do not exist', async () => {
      googleService.exchangeCode.mockResolvedValue({
        sub: 'google-sub',
        email: 'test@test.com',
        given_name: 'John',
      });

      usersRepository.findByGoogleId.mockResolvedValue(null);
      usersRepository.findByEmailWithGoogle.mockResolvedValue(null);

      usersRepository.createGoogleProvider.mockResolvedValue({
        id: 'user-id',
      });

      authService.initiateSession.mockResolvedValue([{ name: 'access' }, { name: 'refresh' }]);

      const result = await oauthGoogleService.authorize('consent-code');

      expect(usersRepository.createGoogleProvider).toHaveBeenCalledWith(
        undefined,
        expect.objectContaining({
          sub: 'google-sub',
          email: 'test@test.com',
          login: 'John',
        }),
      );

      expect(authService.initiateSession).toHaveBeenCalledWith('user-id');

      expect(result).toHaveLength(2);
    });

    it('should attach google provider to existing user with same email', async () => {
      googleService.exchangeCode.mockResolvedValue({
        sub: 'google-sub',
        email: 'test@test.com',
        given_name: 'John',
      });

      usersRepository.findByGoogleId.mockResolvedValue(null);

      usersRepository.findByEmailWithGoogle.mockResolvedValue({
        id: 'existing-user-id',
      });

      usersRepository.createGoogleProvider.mockResolvedValue({
        id: 'existing-user-id',
      });

      authService.initiateSession.mockResolvedValue([{ name: 'access' }, { name: 'refresh' }]);

      await oauthGoogleService.authorize('consent-code');

      expect(usersRepository.createGoogleProvider).toHaveBeenCalledWith(
        'existing-user-id',
        expect.objectContaining({
          sub: 'google-sub',
        }),
      );
    });

    it('should update google email if it changed', async () => {
      googleService.exchangeCode.mockResolvedValue({
        sub: 'google-sub',
        email: 'new@test.com',
        given_name: 'John',
      });

      usersRepository.findByGoogleId.mockResolvedValue({
        id: 'user-id',
        googleAuthProvider: {
          sub: 'google-sub',
          email: 'old@test.com',
        },
      });

      authService.initiateSession.mockResolvedValue([{ name: 'access' }, { name: 'refresh' }]);

      await oauthGoogleService.authorize('consent-code');

      expect(usersRepository.updateGoggleEmail).toHaveBeenCalledWith('google-sub', 'new@test.com');

      expect(authService.initiateSession).toHaveBeenCalledWith('user-id');
    });

    it('should login existing google user without updating email', async () => {
      googleService.exchangeCode.mockResolvedValue({
        sub: 'google-sub',
        email: 'test@test.com',
        given_name: 'John',
      });

      usersRepository.findByGoogleId.mockResolvedValue({
        id: 'user-id',
        googleAuthProvider: {
          sub: 'google-sub',
          email: 'test@test.com',
        },
      });

      authService.initiateSession.mockResolvedValue([{ name: 'access' }, { name: 'refresh' }]);

      await oauthGoogleService.authorize('consent-code');

      expect(usersRepository.updateGoggleEmail).not.toHaveBeenCalled();

      expect(authService.initiateSession).toHaveBeenCalledWith('user-id');
    });
  });
});
