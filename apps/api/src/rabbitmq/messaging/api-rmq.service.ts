import { AmqpConnection } from '@golevelup/nestjs-rabbitmq';
import { Injectable } from '@nestjs/common';
import { randomUUID as uuid } from 'crypto';
import { ConfigService } from '@nestjs/config';
import { RmqCommandResponse, RmqResponseStatuses, UploadAvatarPayload } from '@/libs/rmq/interfaces';
import { AppLogger } from '@/libs/logger/app.logger';

@Injectable()
export class ApiRmqService {
  private readonly logger = new AppLogger(ApiRmqService.name);
  private readonly exchange: string;
  private readonly timeout: number;

  constructor(
    private readonly amqpConnection: AmqpConnection,
    private configService: ConfigService
  ) {
    this.exchange = this.configService.getOrThrow<string>('RMQ_EXCHANGE_NAME');
    this.timeout = +this.configService.getOrThrow<string>('RMQ_UPLOAD_IMAGES_REQUEST_TIMEOUT');
  }

  public async uploadAvatarCommand(payload: UploadAvatarPayload): Promise<RmqCommandResponse<string>> {
    try {
      return await this.amqpConnection.request({
        timeout: this.timeout,
        correlationId: uuid(),
        exchange: this.exchange,
        routingKey: this.configService.getOrThrow<string>('RMQ_UPLOAD_AVATAR_ROUTING_KEY'),
        payload
      });
    } catch (error) {
      this.logger.error(
        `Failed to execute upload.avatar command for file=${payload.file.originalname}, currentImageUrl=${payload.currentImageUrl}`,
        error
      );
      return {
        status: RmqResponseStatuses.ERROR,
        payload: error
      };
    }
  }

  public async uploadImagesCommand(files: Express.Multer.File[]): Promise<RmqCommandResponse<string[]>> {
    try {
      return await this.amqpConnection.request({
        timeout: this.timeout,
        correlationId: uuid(),
        exchange: this.exchange,
        routingKey: this.configService.getOrThrow<string>('RMQ_UPLOAD_IMAGES_ROUTING_KEY'),
        payload: files
      });
    } catch (error) {
      this.logger.error(
        `Failed to execute upload.images command for files=${files.map((f) => f.originalname).join(', ')}`,
        error
      );
      return {
        status: RmqResponseStatuses.ERROR,
        payload: error
      };
    }
  }

  public async removeImagesEvent(itemsForDelete: string[]): Promise<void> {
    try {
      // TODO: проверить, протестировать, нужен ли ответ published?
      await this.amqpConnection.publish(
        this.exchange,
        this.configService.getOrThrow<string>('RMQ_DELETE_IMAGES_ROUTING_KEY'),
        itemsForDelete
      );
    } catch (error) {
      this.logger.error(`Failed to publish delete.images event for paths=${JSON.stringify(itemsForDelete)}`, error);
    }
  }

  public async createPaymentCommand(userId: string): Promise<RmqCommandResponse<string>> {
    try {
      return await this.amqpConnection.request({
        timeout: this.timeout,
        correlationId: uuid(),
        exchange: this.exchange,
        routingKey: this.configService.getOrThrow<string>('RMQ_CREATE_PAYMENT_ROUTING_KEY'),
        payload: userId
      });
    } catch (error) {
      this.logger.error(`Failed to execute create.payment command for userId=${userId}`, error);
      return {
        status: RmqResponseStatuses.ERROR,
        payload: error
      };
    }
  }
}
