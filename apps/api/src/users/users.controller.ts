import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Post,
  Query,
  UploadedFile,
  UseInterceptors
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ProfilesService } from '@/apps/api/src/users/profiles/profiles.service';
import { UpdateProfileDto } from '@/apps/api/src/users/profiles/dto/update-profile.dto';
import { CurrentUser } from '@/apps/api/src/common/decorators/current-user.decorator';
import type { AuthUser } from '@/libs/shared-types';
import { Auth } from '@/apps/api/src/auth/decorators/auth.decorator';
import { FileInterceptor } from '@nestjs/platform-express';

import { PageNumber, UserId, ViewPostDto } from '@/apps/api/src/posts/dto/view-post.dto';
import { ProfilesRepository } from '@/apps/api/src/users/profiles/profiles.repository';
import { ProfileViewDto } from '@/apps/api/src/users/profiles/dto/user-profile-view.dto';
import { Paginated } from '@/libs/shared-types/src';
import { PostsQueryRepo } from '@/apps/api/src/posts/posts.queryRepo';
import { uploadPhotoForAvatarPipe } from '@/apps/api/src/posts/pipes/upload-photo-for-post.pipe';

import { MeDocs, GetProfileDocs, GetUserPostsDocs } from './users.swagger';

@ApiTags('user')
@Controller('user')
export class UsersController {
  constructor(
    private readonly profileService: ProfilesService,
    private readonly profileRepository: ProfilesRepository,
    private readonly postsQueryRepo: PostsQueryRepo
  ) {}

  @MeDocs()
  @Get('me')
  async me(@CurrentUser() user: AuthUser): Promise<ProfileViewDto> {
    const profile = await this.profileRepository.findById(user.id);
    if (!profile) {
      throw new NotFoundException('User was deleted.');
    }
    return ProfileViewDto.toViewDto(profile);
  }

  @GetProfileDocs()
  @Get('/:userId')
  async getProfile(@Param() { userId }: UserId): Promise<ProfileViewDto> {
    const profile = await this.profileRepository.findById(userId);
    if (!profile) {
      throw new NotFoundException('User not found.');
    }
    return ProfileViewDto.toViewDto(profile);
  }

  @Auth()
  @Post()
  editProfile(@CurrentUser() user: AuthUser, @Body() dto: UpdateProfileDto) {
    return this.profileService.editProfile(user.id, dto);
  }

  @Auth()
  @UseInterceptors(FileInterceptor('file'))
  @Post('avatar')
  uploadAvatar(
    @CurrentUser() user: AuthUser,
    @UploadedFile(uploadPhotoForAvatarPipe)
    file: Express.Multer.File
  ) {
    return this.profileService.updateAvatar(user.id, file);
  }

  @Auth()
  @Delete('avatar')
  removeAvatar(@CurrentUser() user: AuthUser) {
    return this.profileService.deleteAvatar(user.id);
  }

  @GetUserPostsDocs()
  @Get('/:userId/posts')
  async getPostsOfUser(@Param() { userId }: UserId, @Query() { page }: PageNumber): Promise<Paginated<ViewPostDto>> {
    return await this.postsQueryRepo.findMany(page, userId);
  }
}
