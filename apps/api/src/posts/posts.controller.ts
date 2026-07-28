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
  UnauthorizedException,
  UploadedFile,
  UseInterceptors
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConsumes,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse
} from '@nestjs/swagger';
import { CreateOrUpdatePostDto } from './dto/create-or-update-post.dto';
import { PostsService } from '@/apps/api/src/posts/posts.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { CurrentUser } from '@/apps/api/src/common/decorators/current-user.decorator';
import type { AuthUser } from '@/libs/shared-types';
import { Auth } from '@/apps/api/src/auth/decorators/auth.decorator';
import { uploadPhotoForPostPipe } from './pipes/upload-photo-for-post.pipe';
import { Paginated } from '@/libs/shared-types/src';
import { PageNumber, UserId, ViewPostDto } from '@/apps/api/src/posts/dto/view-post.dto';
import { PostsQueryRepo } from '@/apps/api/src/posts/posts.queryRepo';

const postResponseSchema = {
  type: 'object',
  properties: {
    id: { type: 'string', format: 'uuid' },
    userId: { type: 'string', format: 'uuid' },
    description: { type: 'string' },
    imageUrl: { type: 'string', nullable: true },
    createdAt: { type: 'string', format: 'date-time' },
    updatedAt: { type: 'string', format: 'date-time' }
  }
} as const;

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
    summary: 'Получение поста',
    description: 'Получение поста по его id через query параметр'
  })
  @ApiQuery({
    name: 'id',
    format: 'uuid',
    description: 'Идентификатор поста',
    required: true,
    type: String
  })
  @ApiOkResponse({ description: 'В ответе сущность поста' })
  @ApiBadRequestResponse({ description: 'Некорректный id.' })
  @ApiNotFoundResponse({ description: 'Пост не найден.' })
  @HttpCode(HttpStatus.OK)
  @Get('by-id')
  async get(@Query('id', ParseUUIDPipe) id: string) {
    const post = await this.postsQueryRepo.getPostById(id);

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    return post;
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

  @ApiCookieAuth('access_token')
  @ApiOperation({
    summary: 'Создание поста',
    description: 'Загружает картинку (JPEG/PNG, до 20 МБ) в хранилище и создаёт пост для текущего пользователя.'
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: { type: 'string', format: 'binary', description: 'Картинка поста (JPEG/PNG, до 20 МБ)' },
        description: { type: 'string', maxLength: 500, description: 'Описание поста' }
      }
    }
  })
  @ApiCreatedResponse({ description: 'Пост создан.', schema: postResponseSchema })
  @ApiBadRequestResponse({ description: 'Файл отсутствует, неверный формат/размер или ошибка валидации описания.' })
  @ApiUnauthorizedResponse({ description: 'Отсутствует или недействителен access_token.' })
  @Auth()
  @UseInterceptors(FileInterceptor('file'))
  @Post()
  async create(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateOrUpdatePostDto,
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

  @ApiCookieAuth('access_token')
  @ApiOperation({
    summary: 'Редактирование поста',
    description: 'Обновляет описание своего поста. Возвращает обновлённый пост.'
  })
  @ApiParam({ name: 'id', format: 'uuid', description: 'Идентификатор поста' })
  @ApiOkResponse({ description: 'Пост обновлён.', schema: postResponseSchema })
  @ApiBadRequestResponse({ description: 'Некорректный id или ошибка валидации описания.' })
  @ApiUnauthorizedResponse({ description: 'Отсутствует или недействителен access_token.' })
  @ApiForbiddenResponse({ description: 'Пост принадлежит другому пользователю.' })
  @ApiNotFoundResponse({ description: 'Пост не найден.' })
  @Auth()
  @Patch(':id')
  async update(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateOrUpdatePostDto
  ) {
    return await this.postsService.update(id, userId, dto);
  }

  @ApiCookieAuth('access_token')
  @ApiOperation({
    summary: 'Удаление поста',
    description: 'Удаляет свой пост и его картинку из хранилища. Тело ответа пустое.'
  })
  @ApiParam({ name: 'id', format: 'uuid', description: 'Идентификатор поста' })
  @ApiNoContentResponse({ description: 'Пост удалён.' })
  @ApiBadRequestResponse({ description: 'Некорректный id.' })
  @ApiUnauthorizedResponse({ description: 'Отсутствует или недействителен access_token.' })
  @ApiForbiddenResponse({ description: 'Пост принадлежит другому пользователю.' })
  @ApiNotFoundResponse({ description: 'Пост не найден.' })
  @Auth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async remove(@CurrentUser('id') userId: string, @Param('id', ParseUUIDPipe) id: string) {
    await this.postsService.delete(id, userId);
  }
}
