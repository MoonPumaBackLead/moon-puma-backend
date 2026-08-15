import { RabbitMQModule } from '@golevelup/nestjs-rabbitmq';
import { Module } from '@nestjs/common';
import { MessagingController } from '@/apps/api/src/rabbitmq/messaging/messaging.controller';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [
    RabbitMQModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => ({
        exchanges: [
          {
            name: config.getOrThrow<string>('RMQ_EXCHANGE_NAME'),
            type: config.getOrThrow<string>('RMQ_EXCHANGE_TYPE')
          }
        ],
        uri: config.getOrThrow<string>('RMQ_URL'),
        connectionInitOptions: { wait: false }
      })
    })
  ],
  controllers: [MessagingController]
})
export class AppRMQModule {}
