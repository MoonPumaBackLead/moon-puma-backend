import { Module } from '@nestjs/common';
import { PostsService } from './posts.service';
import { PrismaModule } from '../prisma/prisma.module';
import { PostsRepository } from './posts.repository';
import { ConfigModule } from '@nestjs/config';
import { PostsController } from '@/apps/api/src/posts/posts.controller';
import { AuthModule } from '@/apps/api/src/auth/auth.module';
import { PostsQueryRepo } from '@/apps/api/src/posts/posts.queryRepo';
import { JwtAppModule } from '@/apps/api/src/auth/jwt/jwt-app.module';
import { ApiRmqModule } from '@/apps/api/src/rabbitmq/rabbitmq.module';

@Module({
  providers: [PostsService, PostsRepository, PostsQueryRepo],
  imports: [PrismaModule, ConfigModule, AuthModule, JwtAppModule, ApiRmqModule],
  controllers: [PostsController],
  exports: [PostsRepository]
})
export class PostsModule {}
