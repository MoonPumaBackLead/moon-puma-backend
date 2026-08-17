import { RabbitRPC } from '@golevelup/nestjs-rabbitmq';
import { Injectable } from '@nestjs/common';
import { RMQ_CONSTANTS } from '@/libs/rmq/constants';

@Injectable()
export class FilesRmqService {
  constructor() {}

  @RabbitRPC({
    exchange: process.env.RMQ_EXCHANGE_NAME!,
    routingKey: RMQ_CONSTANTS.UPLOAD_IMAGES_ROUTING_KEY,
    queue: RMQ_CONSTANTS.UPLOAD_IMAGES_QUEUE
  })
  public async uploadImages(msg: {}) {

    debugger

    return {
      response: 42,
      msg
    };
  }
}
