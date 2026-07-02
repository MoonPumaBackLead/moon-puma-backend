import { IsEmail, IsString, MinLength } from 'class-validator';

export class LoginDto {
  /**
   * Email пользователя
   * @example user@example.com
   */
  @IsEmail()
  email!: string;

  /**
   * Пароль, минимум 6 символов
   * @example P@ssw0rd
   */
  @IsString()
  @MinLength(6)
  password!: string;

  /**
   * Токен reCAPTCHA, полученный на фронтенде
   */
  // пока отключил рекапчу, включим когда фронт будет готов
  // @IsString()
  // recaptchaValue!: string;
}
