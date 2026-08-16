import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { PrismaModule } from '../prisma/prisma.module';
import { UsersRepository } from './users.repository';
import { UsersController } from '@/apps/api/src/users/users.controller';
import { ConfigModule } from '@nestjs/config';
import { ProfilesService } from '@/apps/api/src/users/profiles/profiles.service';
import { ProfilesRepository } from '@/apps/api/src/users/profiles/profiles.repository';
import { StorageModule } from '@/apps/api/src/adapters/file-storage/storage.module';
import { PostsQueryRepo } from '@/apps/api/src/posts/posts.queryRepo';
import { SessionsRepository } from '@/apps/api/src/auth/sessions.repository';
import { JwtAppModule } from '@/apps/api/src/auth/jwt/jwt-app.module';

@Module({
  controllers: [UsersController],
  providers: [UsersService, UsersRepository, ProfilesService, ProfilesRepository, PostsQueryRepo, SessionsRepository],
  imports: [PrismaModule, ConfigModule, StorageModule, JwtAppModule],
  exports: [UsersRepository]
})
export class UsersModule {}
