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
  public async createPayment(userId: string): Promise<RmqCommandResponse<string | null, { message: string }>> {
    try {
      const { url } = await this.paymentService.createCheckoutSession(userId);
      return {
        status: RmqResponseStatuses.SUCCESS,
        payload: url
      };
    } catch (error) {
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
