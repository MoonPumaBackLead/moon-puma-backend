import { forwardRef, Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { PrismaModule } from '../prisma/prisma.module';
import { UsersRepository } from './users.repository';
import { UsersController } from '@/apps/api/src/users/users.controller';
import { ConfigModule } from '@nestjs/config';
import { ProfilesService } from '@/apps/api/src/users/profiles/profiles.service';
import { ProfilesRepository } from '@/apps/api/src/users/profiles/profiles.repository';
import { PostsQueryRepo } from '@/apps/api/src/posts/posts.queryRepo';
import { SessionsRepository } from '@/apps/api/src/auth/sessions.repository';
import { JwtAppModule } from '@/apps/api/src/auth/jwt/jwt-app.module';
import { ApiRmqModule } from '@/apps/api/src/rabbitmq/rabbitmq.module';
import { SubsController } from '@/apps/api/src/users/subscriptions/subs.controller';
import { SubsService } from '@/apps/api/src/users/subscriptions/subs.service';
import { PaymentHistoryRepository } from '@/apps/api/src/users/subscriptions/subs.repository';

@Module({
  controllers: [UsersController, SubsController],
  providers: [
    UsersService,
    UsersRepository,
    ProfilesService,
    ProfilesRepository,
    PostsQueryRepo,
    SessionsRepository,
    SubsService,
    PaymentHistoryRepository
  ],
  imports: [PrismaModule, ConfigModule, JwtAppModule, forwardRef(() => ApiRmqModule)], //TODO обратное обращение породило циклическую зависимость
  exports: [UsersRepository, SubsService]
})
export class UsersModule {}
