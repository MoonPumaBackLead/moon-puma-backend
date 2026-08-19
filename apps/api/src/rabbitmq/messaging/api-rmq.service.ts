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

    let orThrow = this.configService.getOrThrow<string>('RMQ_EXCHANGE_NAME');
    let routingKey = RMQ_CONSTANTS.UPLOAD_IMAGES_ROUTING_KEY;


    console.log("EXCHANGE", orThrow);
    console.log("routingKey", routingKey);
    console.log("files", files);

    return this.amqpConnection.request({
      timeout: 10000,
      correlationId: uuid(),
      exchange: orThrow,
      routingKey: routingKey,
      payload: files
      // payload: files.map((file) => ({
      //   originalname: file.originalname,
      //   mimetype: file.mimetype,
      //   buffer: file.buffer.toString('base64'), // Преобразуем в Base64 строку
      //   size: file.size
      // }))
    });
  }
}
