import { Injectable } from '@nestjs/common';
import { MailerService as NestMailerService } from '@nestjs-modules/mailer';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MailerService {
  constructor(
    private readonly config: ConfigService,
    private readonly mailerService: NestMailerService,
  ) {}

  async sendEmailWithConfirmationLink(targetEmail: string, code: string) {
    await this.mailerService.sendMail({
      to: targetEmail,

      subject: 'Email confirmation',

      html: this.emailConfirmationMailTemplate(code),
    });
  }

  private emailConfirmationMailTemplate(code: string): string {
    return `<h1>Confirmation code</h1>
 <p>To finish confirmation please follow the link below:
     <a href='${this.config.get('CURRENT_URL')}/confirm?code=${code}'>Confirmation link</a>
 </p>`;
  }
}
