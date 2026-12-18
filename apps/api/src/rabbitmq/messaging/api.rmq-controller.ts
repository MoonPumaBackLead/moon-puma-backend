import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { RabbitSubscribe } from '@golevelup/nestjs-rabbitmq';
import { SubsService } from '@/apps/api/src/users/subscriptions/subs.service';

@Injectable()
export class ApiRmqController {
  constructor(
    @Inject(forwardRef(() => SubsService))
    private readonly subsService: SubsService
  ) {}

  @RabbitSubscribe({
    name: 'succeededPayment'
  })
  //здесь нужна гарантированная идемпотетная доставка
  public async grantSubscription(payload: { userId: string; paymentId: string }): Promise<void> {
    console.log('Payment acknowledged, user ID: ', payload.userId);
    await this.subsService.activateSubscription(payload.userId, payload.paymentId);
  }
}
