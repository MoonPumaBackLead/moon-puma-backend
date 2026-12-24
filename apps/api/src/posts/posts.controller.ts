import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CreateOrUpdatePostDto } from './dto/create-or-update-post.dto';
import { PostsService } from '@/apps/api/src/posts/posts.service';
import { FilesInterceptor } from '@nestjs/platform-express';
import { CurrentUser } from '@/apps/api/src/common/decorators/current-user.decorator';
import type { AuthUser } from '@/libs/shared-types';
import { MAX_IMAGES_PER_POST, uploadPhotosForPostPipe } from './pipes/upload-photos-for-post.pipe';
import { Paginated } from '@/libs/shared-types/src';
import { PageNumber, ViewPostDto } from '@/apps/api/src/posts/dto/view-post.dto';
import { PostsQueryRepo } from '@/apps/api/src/posts/posts.queryRepo';

import {
  GetPostsDocs,
  GetPostDocs,
  CreatePostDocs,
  UpdatePostDocs,
  DeletePostDocs,
} from './posts.swagger';

@ApiTags('posts')
@Controller('posts')
export class PostsController {
  constructor(
    private readonly postsService: PostsService,
    private readonly postsQueryRepo: PostsQueryRepo,
  ) {}

  @GetPostsDocs()
  @Get()
  async getPosts(@Query() { page }: PageNumber): Promise<Paginated<ViewPostDto>> {
    return await this.postsQueryRepo.findMany(page);
  }

  @GetPostDocs()
  @HttpCode(HttpStatus.OK)
  @Get(':id')
  async get(@Param('id', ParseUUIDPipe) id: string) {
    const post = await this.postsQueryRepo.getPostById(id);

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    return post;
  }

  @CreatePostDocs()
  @UseInterceptors(FilesInterceptor('files', MAX_IMAGES_PER_POST))
  @Post()
  async create(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateOrUpdatePostDto,
    @UploadedFiles(uploadPhotosForPostPipe)
    files: Express.Multer.File[],
  ) {
    return await this.postsService.create(
      {
        userId: user.id,
        description: dto.description,
      },
      files,
    );
  }

  @UpdatePostDocs()
  @Patch(':id')
  async update(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateOrUpdatePostDto,
  ) {
    return await this.postsService.update(id, userId, dto);
  }

  @DeletePostDocs()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async remove(@CurrentUser('id') userId: string, @Param('id', ParseUUIDPipe) id: string) {
    await this.postsService.delete(id, userId);
  }
}