import { RabbitMQModule } from '@golevelup/nestjs-rabbitmq';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { RabbitMQConfig } from '@golevelup/nestjs-rabbitmq/lib/rabbitmq.interfaces';

@Module({
  imports: [
    RabbitMQModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (config: ConfigService): Promise<RabbitMQConfig> => {
        const exchange = config.getOrThrow<string>('RMQ_EXCHANGE_NAME');

        return {
          exchanges: [
            {
              name: exchange,
              type: config.getOrThrow<string>('RMQ_EXCHANGE_TYPE')
            }
          ],
          uri: config.getOrThrow<string>('RMQ_URL'),
          connectionInitOptions: { wait: false },
          handlers: {
            uploadImages: {
              exchange,
              routingKey: config.getOrThrow<string>('RMQ_UPLOAD_IMAGES_ROUTING_KEY'),
              queue: config.getOrThrow<string>('RMQ_UPLOAD_IMAGES_QUEUE')
            },
            uploadAvatar: {
              exchange,
              routingKey: config.getOrThrow<string>('RMQ_UPLOAD_AVATAR_ROUTING_KEY'),
              queue: config.getOrThrow<string>('RMQ_UPLOAD_AVATAR_QUEUE')
            },
            deleteImagesForPost: {
              exchange,
              routingKey: config.getOrThrow<string>('RMQ_DELETE_IMAGES_ROUTING_KEY'),
              queue: config.getOrThrow<string>('RMQ_DELETE_IMAGES_QUEUE')
            },
            createPayment: {
              exchange,
              routingKey: config.getOrThrow<string>('RMQ_CREATE_PAYMENT_ROUTING_KEY'),
              queue: config.getOrThrow<string>('RMQ_CREATE_PAYMENT_QUEUE')
            },
            succeededPayment: {
              exchange,
              routingKey: config.getOrThrow<string>('RMQ_GRANT_SUB_ROUTING_KEY'),
              queue: config.getOrThrow<string>('RMQ_GRANT_SUB_QUEUE')
            }
          }
        };
      }
    })
  ],
  exports: [RabbitMQModule]
})
export class CommonRMQModule {}
