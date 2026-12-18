import { RabbitRPC } from '@golevelup/nestjs-rabbitmq';
import { Injectable } from '@nestjs/common';
import { RmqCommandResponse, RmqResponseStatuses } from '@/libs/rmq/interfaces';
import { PaymentService } from '@/apps/payments/src/payments.service';

@Injectable()
export class PaymentsRmqController {
  constructor(private readonly paymentService: PaymentService) {}

  @RabbitRPC({
    name: 'createPayment'
  })
  public async createPayment(payload: {
    userId: string;
    renewal: boolean;
  }): Promise<RmqCommandResponse<string | null, { message: string }>> {
    console.log(`Creating Payment`);
    try {
      const { url } = await this.paymentService.createCheckoutSession(payload.userId, payload.renewal);
      console.log('success');
      return {
        status: RmqResponseStatuses.SUCCESS,
        payload: url
      };
    } catch (error) {
      console.log(error);
      return {
        status: RmqResponseStatuses.ERROR,
        payload: null,
        meta: {
          message: JSON.stringify(error?.message)
        }
      };
    }
  }
}
