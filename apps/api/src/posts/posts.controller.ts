import { Body, Controller, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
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
  create(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreatePostDto,
    @UploadedFile(uploadPhotoForPostPipe)
    file: Express.Multer.File
  ) {
    debugger;
    console.log(dto, file);
    // return this.postsService.create(dto, file);
  }

  // @UseInterceptors(FileInterceptor('file'))
  // create(@Body() dto: CreatePostDto) {
  //   debugger;
  //   console.log(dto);
  //   // return this.authService.register(dto);
  // }
}
