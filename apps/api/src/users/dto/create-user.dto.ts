export class CreateUserDto {
  email: string;
  login: string;
  passwordHash: string;
  confirmationCode: string;
  expiredAt: Date;
}
