import { RabbitRPC, RabbitSubscribe } from '@golevelup/nestjs-rabbitmq';
import { Injectable } from '@nestjs/common';
import { FilesService } from '@/apps/files/src/files/files.service';
import { RmqCommandResponse, RmqResponseStatuses, type UploadAvatarPayload } from '@/libs/rmq/interfaces';

@Injectable()
export class FilesRmqController {
  constructor(private readonly filesService: FilesService) {}

  @RabbitRPC({
    name: 'uploadImages'
  })
  public async uploadImages(msg: Express.Multer.File[]): Promise<RmqCommandResponse<string[], { message: string }>> {
    try {
      const paths = await this.filesService.uploadImages(msg);
      return {
        status: RmqResponseStatuses.SUCCESS,
        payload: paths
      };
    } catch (error) {
      return {
        status: RmqResponseStatuses.ERROR,
        payload: [],
        meta: {
          message: JSON.stringify(error?.message)
        }
      };
    }
  }

  @RabbitRPC({
    name: 'uploadAvatar'
  })
  public async uploadAvatar(msg: UploadAvatarPayload) {
    try {
      const paths = await this.filesService.updateAvatar(msg);
      return {
        status: RmqResponseStatuses.SUCCESS,
        payload: paths
      };
    } catch (error) {
      return {
        status: RmqResponseStatuses.ERROR,
        payload: [],
        meta: {
          message: JSON.stringify(error?.message)
        }
      };
    }
  }

  @RabbitSubscribe({
    name: 'deleteImagesForPost'
  })
  public async deleteImagesForPost(msg: string[]) {
    await this.filesService.removeImagesForPost(msg);
  }
}
