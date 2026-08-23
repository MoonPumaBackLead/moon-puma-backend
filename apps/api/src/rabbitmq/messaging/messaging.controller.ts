import { AmqpConnection } from '@golevelup/nestjs-rabbitmq';
import { Body, Controller, Post } from '@nestjs/common';
import { IsDefined, IsOptional, IsString } from 'class-validator';

class PublishMessageDto {
  @IsOptional()
  @IsString()
  routingKey?: string;

  @IsDefined()
  payload: unknown;
}

//Tолько для DEV, работа с rmq напрямую из API для отладки
@Controller('messaging')
export class MessagingController {
  constructor(private readonly amqpConnection: AmqpConnection) {}

  @Post('publish')
  public async publish(@Body() body: PublishMessageDto) {
    const routingKey = body?.routingKey ?? 'route.a';
    await this.amqpConnection.publish('app-exchange', routingKey, body.payload);
    return { exchange: 'app-exchange', routingKey, payload: body.payload };
  }

  @Post('rpc')
  public async rpc(@Body() body: PublishMessageDto) {
    const routingKey = body.routingKey ?? 'rpc-route';
    // return this.amqpConnection.request({
    //   exchange: 'app-exchange',
    //   routingKey,
    //   payload: body.payload
    // });

  }

  @Post('test')
  public async test(@Body() body: any) {
    return { body };
  }
}
