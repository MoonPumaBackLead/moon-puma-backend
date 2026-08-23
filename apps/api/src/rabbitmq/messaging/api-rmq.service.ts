import { AmqpConnection } from '@golevelup/nestjs-rabbitmq';
import { Injectable } from '@nestjs/common';
import { randomUUID as uuid } from 'crypto';
import { RMQ_CONSTANTS } from '@/libs/rmq/constants';
import { ConfigService } from '@nestjs/config';
import { RmqCommandResponse } from '@/libs/rmq/interfaces';

@Injectable()
export class ApiRmqService {
  constructor(
    private readonly amqpConnection: AmqpConnection,
    private configService: ConfigService
  ) {}

  public async uploadImagesCommand(files: Express.Multer.File[]): Promise<RmqCommandResponse<string[]>> {
    return this.amqpConnection.request({
      timeout: +RMQ_CONSTANTS.UPLOAD_IMAGES_REQUEST_TIMEOUT,
      correlationId: uuid(),
      exchange: this.configService.getOrThrow<string>('RMQ_EXCHANGE_NAME'),
      routingKey: RMQ_CONSTANTS.UPLOAD_IMAGES_ROUTING_KEY,
      payload: files
    });
  }
}
