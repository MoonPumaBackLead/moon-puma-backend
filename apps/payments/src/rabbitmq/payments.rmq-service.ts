import { Injectable, Logger } from '@nestjs/common';
import { AmqpConnection } from '@golevelup/nestjs-rabbitmq';
import { ConfigService } from '@nestjs/config';
//TODO import из api?
import { SubsService } from '@/apps/api/src/users/subscriptions/subs.service';

@Injectable()
export class PaymentRmqService {
  private readonly logger = new Logger(PaymentRmqService.name);
  private readonly exchange: string;

  constructor(
    private readonly amqpConnection: AmqpConnection,
    private configService: ConfigService,
    //TODO import из api?
    // private readonly subsService: SubsService
  ) {
    this.exchange = this.configService.getOrThrow<string>('RMQ_EXCHANGE_NAME');
  }

  public async grantSubscriptionEvent(userId: string, paymentId: string): Promise<void> {
    try {
      //TODO проверить,протестировать, нужен ли ответ published?
      const published = await this.amqpConnection.publish(
        this.exchange,
        this.configService.getOrThrow<string>('RMQ_GRANT_SUB_ROUTING_KEY'),
        userId,
        paymentId
      );
    } catch (error) {
      this.logger.error(
        `Failed to publish grant.sub event ${JSON.stringify({ userId: userId, paymentId: paymentId })}`,
        error
      );
    }
  }
}
