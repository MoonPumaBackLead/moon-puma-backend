import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  UploadedFile,
  UseInterceptors
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CreatePostDto } from './dto/create-post.dto';
import { PostsService } from '@/apps/api/src/posts/posts.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { CurrentUser } from '@/apps/api/src/common/decorators/current-user.decorator';
import type { AuthUser } from '@/libs/shared-types';
import { Auth } from '@/apps/api/src/auth/decorators/auth.decorator';
import { uploadPhotoForPostPipe } from './pipes/upload-photo-for-post.pipe';

@ApiTags('posts')
@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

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
