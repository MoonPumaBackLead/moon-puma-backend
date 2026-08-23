import { AmqpConnection } from '@golevelup/nestjs-rabbitmq';
import { Injectable, Logger } from '@nestjs/common';
import { randomUUID as uuid } from 'crypto';
import { RMQ_CONSTANTS } from '@/libs/rmq/constants';
import { ConfigService } from '@nestjs/config';
import { RmqCommandResponse, UploadAvatarPayload } from '@/libs/rmq/interfaces';

@Injectable()
export class ApiRmqService {
  private readonly logger = new Logger(ApiRmqService.name);

  constructor(
    private readonly amqpConnection: AmqpConnection,
    private configService: ConfigService
  ) {}

  public async uploadAvatarCommand(payload:UploadAvatarPayload): Promise<RmqCommandResponse<string>> {
    return this.amqpConnection.request({
      timeout: +RMQ_CONSTANTS.UPLOAD_IMAGES_REQUEST_TIMEOUT,
      correlationId: uuid(),
      exchange: this.configService.getOrThrow<string>('RMQ_EXCHANGE_NAME'),
      routingKey: RMQ_CONSTANTS.UPLOAD_IMAGES_ROUTING_KEY,
      payload
    });
  }

  public async uploadImagesCommand(files: Express.Multer.File[]): Promise<RmqCommandResponse<string[]>> {
    return this.amqpConnection.request({
      timeout: +RMQ_CONSTANTS.UPLOAD_IMAGES_REQUEST_TIMEOUT,
      correlationId: uuid(),
      exchange: this.configService.getOrThrow<string>('RMQ_EXCHANGE_NAME'),
      routingKey: RMQ_CONSTANTS.UPLOAD_IMAGES_ROUTING_KEY,
      payload: files
    });
  }

  public async removeImagesEvent(itemsForDelete: string[]): Promise<void> {
    const exchange = this.configService.getOrThrow<string>('RMQ_EXCHANGE_NAME');

    try {
      const published = await this.amqpConnection.publish(
        exchange,
        RMQ_CONSTANTS.DELETE_IMAGES_ROUTING_KEY,
        itemsForDelete
      );
    } catch (error) {
      this.logger.error(`Failed to publish delete.images event for paths=${JSON.stringify(itemsForDelete)}`, error);
    }
  }
}
