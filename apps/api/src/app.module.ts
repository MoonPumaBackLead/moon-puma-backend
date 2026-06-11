import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
// import { CustomMailerModule } from '@/apps/api/src/adapters/mailer/mailer.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([]),
    UsersModule,
    AuthModule,
    // CustomMailerModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
