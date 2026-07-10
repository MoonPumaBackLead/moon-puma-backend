import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UploadedFile,
  UseInterceptors
} from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { CreatePostDto } from './dto/create-post.dto';
import { PostsService } from '@/apps/api/src/posts/posts.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { CurrentUser } from '@/apps/api/src/common/decorators/current-user.decorator';
import type { AuthUser } from '@/libs/shared-types';
import { Auth } from '@/apps/api/src/auth/decorators/auth.decorator';
import { uploadPhotoForPostPipe } from './pipes/upload-photo-for-post.pipe';
import { Paginated } from '@/libs/shared-types/src';
import { PageNumber, UserId, ViewPostDto } from '@/apps/api/src/posts/dto/view-post.dto';
import { PostsQueryRepo } from '@/apps/api/src/posts/posts.queryRepo';

@ApiTags('posts')
@Controller('posts')
export class PostsController {
  constructor(
    private readonly postsService: PostsService,
    private readonly postsQueryRepo: PostsQueryRepo
  ) {}

  @ApiOperation({
    summary: 'Получение всех постов',
    description: 'Выдает 4(по умолчанию) последних глобально созданных поста'
  })
  @ApiQuery({ name: 'page' })
  @ApiOkResponse({ description: 'Возвращает список постов с пагинацией' })
  @Get()
  async getPosts(@Query() { page }: PageNumber): Promise<Paginated<ViewPostDto>> {
    return await this.postsQueryRepo.findMany(page);
  }

  @ApiOperation({
    summary: 'Получение постов выбранного пользователя',
    description: 'Выдает 8(по умолчанию) постов принадлежащих пользователю с ID из URL'
  })
  @ApiParam({ name: 'userId' })
  @ApiQuery({ name: 'page' })
  @ApiOkResponse({ description: 'Возвращает список постов с пагинацией' })
  @Get('/:userId')
  async getPostsOfUser(@Param() { userId }: UserId, @Query() { page }: PageNumber): Promise<Paginated<ViewPostDto>> {
    return await this.postsQueryRepo.findManyOfUser(userId, page);
  }

  @Auth()
  @UseInterceptors(FileInterceptor('file'))
  @Post()
  async create(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreatePostDto,
    @UploadedFile(uploadPhotoForPostPipe)
    file: Express.Multer.File
  ) {
    return await this.postsService.create(
      {
        userId: user.id,
        description: dto.description
      },
      file
    );
  }

  @Auth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async remove(@CurrentUser('id') userId: string, @Param('id', ParseUUIDPipe) id: string) {
    await this.postsService.delete(id, userId);
  }
}
