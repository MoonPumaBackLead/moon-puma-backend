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
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBadRequestResponse, ApiBody, ApiConsumes,
  ApiCookieAuth,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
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
import { ProfileType } from '@/libs/prisma';

const profileResponseSchema = {
  type: 'object',
  properties: {
    userId: { type: 'string', format: 'uuid' },
    login: { type: 'string' },
    email: { type: 'string', format: 'isEmail' },
    firstName: { type: 'string', nullable: true },
    lastName: { type: 'string', nullable: true },
    birthDate: { type: 'string', format: 'date-time', nullable: true },
    country: { type: 'string', nullable: true },
    city: { type: 'string', nullable: true },
    description: { type: 'string', nullable: true },
    avatarLink: { type: 'string', nullable: true },
    subscriptionTier: { type: 'string', enum: Object.values(ProfileType), nullable: true },
    subscriptionExpiresAt: { type: 'string', format: 'date-time', nullable: true }
  }
} as const;

@ApiTags('user')
@Controller('user')
export class UsersController {
  constructor(
    private readonly profileService: ProfilesService,
    private readonly profileRepository: ProfilesRepository,
    private readonly postsQueryRepo: PostsQueryRepo
  ) {}

  @ApiCookieAuth('access_token')
  @ApiOperation({
    summary: 'Профиль текущего пользователя',
    description: 'Возвращает данные авторизованного пользователя по access_token.'
  })
  @ApiOkResponse({
    description: 'Данные текущего пользователя.',
    schema: profileResponseSchema
  })
  @ApiUnauthorizedResponse({ description: 'Отсутствует или недействителен access_token.' })
  @Auth()
  @Get('me')
  async me(@CurrentUser() user: AuthUser): Promise<ProfileViewDto> {
    const profile = await this.profileRepository.findById(user.id);
    if (!profile) {
      throw new NotFoundException('User was deleted.');
    }
    return ProfileViewDto.toViewDto(profile);
  }

  @ApiOperation({
    summary: 'Профиль выбранного пользователь',
    description: 'Возвращает данные пользователя по ID из параметров.'
  })
  @ApiParam({ name: 'userId' })
  @ApiOkResponse({
    description: 'Данные пользователя.',
    schema: profileResponseSchema
  })
  @ApiBadRequestResponse({ description: 'Неверный формат userId.' })
  @ApiNotFoundResponse({ description: 'Пользовать с предоставленным ID не найден.' })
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


  @ApiOperation({
    summary: 'Получение постов выбранного пользователя',
    description: 'Выдает 8(по умолчанию) постов принадлежащих пользователю с ID из URL'
  })
  @ApiParam({ name: 'userId' })
  @ApiQuery({ name: 'page' })
  @ApiOkResponse({ description: 'Возвращает список постов с пагинацией' })
  @Get('/:userId/posts')
  async getPostsOfUser(@Param() { userId }: UserId, @Query() { page }: PageNumber): Promise<Paginated<ViewPostDto>> {
    return await this.postsQueryRepo.findMany(page, userId);
  }

}
