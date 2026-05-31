import { Injectable } from '@nestjs/common';
import { MailerService as NestMailerService } from '@nestjs-modules/mailer';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MailerService {
  constructor(
    private readonly mailerService: NestMailerService,
    private readonly config: ConfigService,
  ) {}

  async sendEmailWithConfirmationLink(targetEmail: string, code: string, type: string) {
    await this.mailerService.sendMail({
      to: targetEmail,

      subject: 'Email confirmation',

      html: this.emailConfirmationMailTemplate(code, type),
    });
  }

  async sendRecoveryPasswordLink(targetEmail: string, code: string, type: string) {
    await this.mailerService.sendMail({
      to: targetEmail,
      subject: 'Password recovery',
      html: this.recoveryPasswordTemplate(code, type),
    });
  }

  private recoveryPasswordTemplate(code: string, queryParam: string): string {
    const baseUrl = this.config.get<string>('CURRENT_URL');
    return `<h1>Password recovery</h1>
 <p>We received a request to reset your password. Follow the link below to set a new one:
     <a href='${baseUrl}?${queryParam}=${code}'>Reset password</a>
 </p>
 <p>If you did not request a password reset, please ignore this email.</p>`;
  }

  private emailConfirmationMailTemplate(code: string, queryParam: string): string {
    const baseUrl = this.config.get<string>('CURRENT_URL');
    return `<h1>Confirmation code</h1>
 <p>To finish confirmation please follow the link below:
     <a href='${baseUrl}?${queryParam}=${code}'>Confirmation code</a>
 </p>`;
  }
}
