import { Module } from '@nestjs/common';
import { PostsService } from './posts.service';
import { PrismaModule } from '../prisma/prisma.module';
import { PostsRepository } from './posts.repository';
import { ConfigModule } from '@nestjs/config';
import { PostsController } from '@/apps/api/src/posts/posts.controller';
import { AuthModule } from '@/apps/api/src/auth/auth.module';

@Module({
  providers: [PostsService, PostsRepository],
  imports: [PrismaModule, ConfigModule, AuthModule],
  controllers: [PostsController],
  exports: [PostsRepository]
})
export class PostsModule {}
