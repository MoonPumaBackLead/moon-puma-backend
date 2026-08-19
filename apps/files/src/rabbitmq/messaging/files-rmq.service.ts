import { RabbitRPC } from '@golevelup/nestjs-rabbitmq';
import { Injectable } from '@nestjs/common';
import { RMQ_CONSTANTS } from '@/libs/rmq/constants';
import { ConfigService } from '@nestjs/config';
import { FilesService } from '@/apps/files/src/files.service';

@Injectable()
export class FilesRmqService {
  constructor(private readonly filesService: FilesService) {}

  // @RabbitRPC({
  //   exchange: process.env.RMQ_EXCHANGE_NAME!,
  //   routingKey: RMQ_CONSTANTS.UPLOAD_IMAGES_ROUTING_KEY,
  //   queue: RMQ_CONSTANTS.UPLOAD_IMAGES_QUEUE
  // })

  @RabbitRPC({
    exchange: 'app-exchange',
    routingKey: 'upload.images',
    queue: 'upload-images-queue'
  })
  public async uploadImages(msg: any) {
    console.log('MESSAGE', msg);
    await this.filesService.uploadImages(msg);
    debugger
    return {
      response: 42,
      msg
    };
  }
}
