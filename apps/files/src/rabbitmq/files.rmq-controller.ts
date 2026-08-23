import { RabbitRPC, RabbitSubscribe } from '@golevelup/nestjs-rabbitmq';
import { Injectable } from '@nestjs/common';
import { RMQ_CONSTANTS } from '@/libs/rmq/constants';
import { FilesService } from '@/apps/files/src/files/files.service';
import { RmqCommandResponse, RmqResponseStatuses, type UploadAvatarPayload } from '@/libs/rmq/interfaces';

@Injectable()
export class FilesRmqController {
  constructor(private readonly filesService: FilesService) {}

  @RabbitRPC({
    exchange: process.env.RMQ_EXCHANGE_NAME!,
    routingKey: RMQ_CONSTANTS.UPLOAD_IMAGES_ROUTING_KEY,
    queue: RMQ_CONSTANTS.UPLOAD_IMAGES_QUEUE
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
          message: error?.message
        }
      };
    }
  }

  @RabbitRPC({
    exchange: process.env.RMQ_EXCHANGE_NAME!,
    routingKey: RMQ_CONSTANTS.UPLOAD_IMAGES_ROUTING_KEY,
    queue: RMQ_CONSTANTS.UPLOAD_AVATAR_QUEUE
  })
  public async uploadAvatar(msg: UploadAvatarPayload ) {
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
          message: error?.message
        }
      };
    }
  }

  @RabbitSubscribe({
    exchange: process.env.RMQ_EXCHANGE_NAME!,
    routingKey: RMQ_CONSTANTS.DELETE_IMAGES_ROUTING_KEY,
    queue: RMQ_CONSTANTS.DELETE_IMAGES_QUEUE
  })
  public async deleteImagesForPost(msg: string[]) {
    await this.filesService.removeImagesForPost(msg);
  }
}
