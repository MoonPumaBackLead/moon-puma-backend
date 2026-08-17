import { AmqpConnection } from '@golevelup/nestjs-rabbitmq';
import { Injectable } from '@nestjs/common';
import { randomUUID as uuid } from 'crypto';
import { RMQ_CONSTANTS } from '@/libs/rmq/constants';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ApiRmqService {
  constructor(
    private readonly amqpConnection: AmqpConnection,
    private configService: ConfigService
  ) {}

  public async uploadImages(files: Express.Multer.File[]): Promise<any> {

    console.log("uploadImages!!!");
    console.log("this:", this);

    return this.amqpConnection.request({
      timeout: 10000,
      correlationId: uuid(),
      exchange: this.configService.getOrThrow<string>('RMQ_EXCHANGE_TYPE'),
      routingKey: RMQ_CONSTANTS.UPLOAD_IMAGES_ROUTING_KEY,
      payload: files
    });
  }
}
