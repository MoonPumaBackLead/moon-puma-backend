import { forwardRef, Inject, Injectable, InternalServerErrorException } from '@nestjs/common';
import { ApiRmqService } from '@/apps/api/src/rabbitmq/messaging/api-rmq.service';
import { RmqResponseStatuses } from '@/libs/rmq/interfaces';
import { PaymentHistoryRepository } from '@/apps/api/src/users/subscriptions/subs.repository';
import { UsersRepository } from '@/apps/api/src/users/users.repository';
import { ProfilesRepository } from '@/apps/api/src/users/profiles/profiles.repository';
import { DateUtil } from '@/apps/api/src/common/utils/date.util';

@Injectable()
export class SubsService {
  constructor(
    @Inject(forwardRef(() => ApiRmqService))
    private readonly rmqAdapter: ApiRmqService,
    private readonly usersRepository: UsersRepository,
    private readonly paymentHistoryRepository: PaymentHistoryRepository,
    private readonly profilesRepository: ProfilesRepository
  ) {}

  async createPaymentSession(userId: string, renewal: boolean): Promise<string | null> {
    const { status, payload } = await this.rmqAdapter.createPaymentCommand(userId, renewal);
    if (!status || status === RmqResponseStatuses.ERROR) {
      throw new InternalServerErrorException(
        'Failed to create payment session: payments service did not respond successfully'
      );
    }

    return payload;
  }

  async activateSubscription(userId: string, paymentId: string): Promise<void> {
    const expiresAt = DateUtil.fromNowInDays(30);
    await Promise.all([
      this.usersRepository.grantSubscription(userId),
      this.paymentHistoryRepository.create(userId, paymentId, expiresAt, false), //TODO передавать recurring по RMQ
      this.profilesRepository.updateLastSubscription(userId, expiresAt)
    ]).catch((err) => {
      throw new Error(err);
    });
  }
}
