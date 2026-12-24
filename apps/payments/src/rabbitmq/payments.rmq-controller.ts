import { RabbitRPC } from '@golevelup/nestjs-rabbitmq';
import { Injectable } from '@nestjs/common';
import { RmqCommandResponse, RmqResponseStatuses } from '@/libs/rmq/interfaces';
import { PaymentService } from '@/apps/payments/src/payments.service';
import { AppLogger } from '@/libs/logger/app.logger';

@Injectable()
export class PaymentsRmqController {
  private readonly logger = new AppLogger(PaymentsRmqController.name);

  constructor(private readonly paymentService: PaymentService) {}

  @RabbitRPC({
    name: 'createPayment'
  })
  public async createPayment(userId: string): Promise<RmqCommandResponse<string | null, { message: string }>> {
    this.logger.log(`Creating payment for userId=${userId}`);
    try {
      const { url } = { url: 'ura' }; // await this.paymentService.createCheckoutSession(userId);
      this.logger.log(`Payment created for userId=${userId}`);
      return {
        status: RmqResponseStatuses.SUCCESS,
        payload: url
      };
    } catch (error) {
      this.logger.error(`Failed to create payment for userId=${userId}`, error);
      return {
        status: RmqResponseStatuses.ERROR,
        payload: null,
        meta: {
          message: JSON.stringify(error instanceof Error ? error.message : error)
        }
      };
    }
  }
}
