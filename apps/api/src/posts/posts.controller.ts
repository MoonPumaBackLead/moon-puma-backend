import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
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
  ApiTags,
  ApiUnauthorizedResponse
} from '@nestjs/swagger';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { PostsService } from '@/apps/api/src/posts/posts.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { CurrentUser } from '@/apps/api/src/common/decorators/current-user.decorator';
import type { AuthUser } from '@/libs/shared-types';
import { Auth } from '@/apps/api/src/auth/decorators/auth.decorator';
import { uploadPhotoForPostPipe } from './pipes/upload-photo-for-post.pipe';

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
  constructor(private readonly postsService: PostsService) {}

  @ApiCookieAuth('access_token')
  @ApiOperation({
    summary: 'Создание поста',
    description: 'Загружает картинку (JPEG/PNG, до 20 МБ) в хранилище и создаёт пост от имени текущего пользователя.'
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
    @Body() dto: UpdatePostDto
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
