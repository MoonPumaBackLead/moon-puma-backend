import { forwardRef, Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { PrismaModule } from '../prisma/prisma.module';
import { UsersRepository } from './users.repository';
import { ConfigModule } from '@nestjs/config';
import { UsersController } from '@/apps/api/src/users/users.controller';
import { AuthModule } from '@/apps/api/src/auth/auth.module';
import { ProfilesService } from '@/apps/api/src/users/profiles/profiles.service';
import { ProfilesRepository } from '@/apps/api/src/users/profiles/profiles.repository';
import { StorageModule } from '@/apps/api/src/adapters/file-storage/storage.module';

@Module({
  controllers: [UsersController],
  providers: [UsersService, UsersRepository, ProfilesService, ProfilesRepository],
  imports: [PrismaModule, ConfigModule, StorageModule, forwardRef(() => AuthModule)], //TODO пофиксить цикличность
  exports: [UsersRepository]
})
export class UsersModule {}
