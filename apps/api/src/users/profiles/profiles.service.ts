import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException
} from '@nestjs/common';
import { Prisma } from '@/libs/prisma';
import { ProfilesRepository } from '@/apps/api/src/users/profiles/profiles.repository';
import { UpdateProfileDto } from '@/apps/api/src/users/profiles/dto/update-profile.dto';
import { DateUtil } from '@/apps/api/src/common/utils/date.util';
import { ApiRmqService } from '@/apps/api/src/rabbitmq/messaging/api-rmq.service';
import { RmqResponseStatuses } from '@/libs/rmq/interfaces';

@Injectable()
export class ProfilesService {
  private readonly logger = new Logger(ProfilesService.name);
  private readonly minimumAge: number = 13;

  constructor(
    private readonly profilesRepository: ProfilesRepository,
    private readonly rmqService: ApiRmqService
  ) {}

  async editProfile(userId: string, data: UpdateProfileDto) {
    if (!DateUtil.isOldEnough(data.dateOfBirth, this.minimumAge)) {
      throw new ForbiddenException(`Users of age below ${this.minimumAge} are not allowed to create a profile.`);
    }
    const profile: Prisma.ProfileUpdateInput = {
      ...data,
      user: { update: { login: data.newUsername } }
    };

    return this.profilesRepository.update(userId, profile);
  }

  async updateAvatar(userId: string, file: Express.Multer.File) {
    const profile = await this.profilesRepository.findById(userId);

    if (!profile) {
      throw new NotFoundException('User profile not found');
    }

    const { imageUrl: currentImageUrl } = profile;

    const { status, payload } = await this.rmqService.uploadAvatarCommand({ file, currentImageUrl });

    if (!status || status === RmqResponseStatuses.ERROR) {
      throw new InternalServerErrorException('Failed to upload avatar: files service did not respond successfully');
    }

    const updatePhotoUserDTO: Prisma.ProfileUpdateInput = { imageUrl: payload };

    return this.profilesRepository.update(userId, updatePhotoUserDTO);
  }

  async deleteAvatar(userId: string): Promise<void> {
    const profile = await this.profilesRepository.findById(userId);

    if (!profile) {
      throw new NotFoundException('User profile not found');
    }

    const { imageUrl } = profile;

    await this.profilesRepository.update(userId, { imageUrl: null });

    if (imageUrl) {
      await this.rmqService.removeImagesEvent([imageUrl]);
    }
  }
}
