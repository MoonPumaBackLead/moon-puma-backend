import { ApiTags } from '@nestjs/swagger';
import { Controller, HttpCode, HttpStatus, InternalServerErrorException, Post } from '@nestjs/common';
import { CurrentUser } from '@/apps/api/src/common/decorators/current-user.decorator';
import type { AuthUser } from '@/libs/shared-types';
import { SubsService } from '@/apps/api/src/users/subscriptions/subs.service';
import { PayForSubDocs } from './subs.swagger';

@ApiTags('subscriptions')
@Controller('user/subscribe')
export class SubsController {
  constructor(private readonly subsService: SubsService) {}

  @PayForSubDocs()
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async payForSub(@CurrentUser() user: AuthUser): Promise<string> {
    const URL: string | null = await this.subsService.createPaymentSession(user.id);
    if (!URL) {
      throw new InternalServerErrorException();
    }
    return URL;
  }
}
