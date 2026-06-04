import { Module } from '@nestjs/common';
import { MailerModule } from '@nestjs-modules/mailer';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { MailerService } from './mailer.service';

@Module({
  imports: [
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        transport: {
          service: 'gmail',

          auth: {
            user: config.get<string>('MAILER_ADDR'),
            pass: config.get<string>('MAILER_PASS'),
          },
        },

        defaults: {
          from: `"Sendling" <${config.get<string>('MAILER_ADDR')}>`,
        },
      }),
    }),
  ],

  providers: [MailerService],

  exports: [MailerService],
})
export class CustomMailerModule {}
