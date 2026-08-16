import { Module } from '@nestjs/common';
import { PostsService } from './posts.service';
import { PrismaModule } from '../prisma/prisma.module';
import { PostsRepository } from './posts.repository';
import { ConfigModule } from '@nestjs/config';
import { PostsController } from '@/apps/api/src/posts/posts.controller';
import { AuthModule } from '@/apps/api/src/auth/auth.module';
import { StorageModule } from '@/apps/api/src/adapters/file-storage/storage.module';
import { PostsQueryRepo } from '@/apps/api/src/posts/posts.queryRepo';
import { JwtAppModule } from '@/apps/api/src/auth/jwt/jwt-app.module';

@Module({
  providers: [PostsService, PostsRepository, PostsQueryRepo],
  imports: [PrismaModule, ConfigModule, AuthModule, StorageModule, JwtAppModule],
  controllers: [PostsController],
  exports: [PostsRepository]
})
export class PostsModule {}
