import { ForbiddenException, Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { type FileStorage, IMAGE_STORAGE } from '@/apps/api/src/adapters/file-storage/storage.interface';
import { Prisma } from '@/libs/prisma';
import { ProfilesRepository } from '@/apps/api/src/users/profiles/profiles.repository';
import { UpdateProfileDto } from '@/apps/api/src/users/profiles/dto/update-profile.dto';
import { DateUtil } from '@/apps/api/src/common/utils/date.util';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ProfilesService {
  private readonly logger = new Logger(ProfilesService.name);
  private readonly minimumAge: number;

  constructor(
    @Inject(IMAGE_STORAGE)
    private readonly supabaseStorage: FileStorage,
    private readonly profilesRepository: ProfilesRepository,
    private readonly config: ConfigService
  ) {
    this.minimumAge = this.config.getOrThrow('MINIMUM_AGE_TO_CREATE_PROFILE', 13);
  }

  async editProfile(userId: string, data: UpdateProfileDto) {
    if (!DateUtil.isOldEnough(data.dateOfBirth, this.minimumAge)) {
      throw new ForbiddenException(`Users of age below ${this.minimumAge} are not allowed to create a profile.`);
    }
    const profile: Prisma.ProfileCreateInput = {
      ...data,
      user: { connect: { id: userId } }
    };

    return this.profilesRepository.create(profile);
  }

  async addImage(userId: string, file: Express.Multer.File) {
    const { originalname } = file;

    const path = await this.supabaseStorage.uploadImage('images/' + originalname + Date.now().toString(), file.buffer);
    const imageUrl = this.supabaseStorage.getLink(path);
    const updatePhoto: Prisma.ProfileUpdateInput = { imageUrl };

    return this.profilesRepository.update(userId, updatePhoto);
  }

  async deleteImage(userId: string): Promise<void> {
    const profile = await this.profilesRepository.findById(userId);

    if (!profile) {
      throw new NotFoundException('User profile not found');
    }

    await this.profilesRepository.update(userId, { imageUrl: null });

    if (profile.imageUrl) {
      try {
        const index = profile.imageUrl.indexOf('/images/');
        const path = profile.imageUrl.slice(index + 1);
        const deleted = await this.supabaseStorage.delete(path);

        if (!deleted) {
          this.logger.error(`Failed to delete image from storage for user profile ${userId}: ${profile.imageUrl}`);
        }
      } catch (error) {
        this.logger.error(`Error while deleting image from storage for user profile ${userId}`, error);
      }
    }
  }
}
