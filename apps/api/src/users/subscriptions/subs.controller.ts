import { ApiCookieAuth, ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { Body, Controller, HttpCode, HttpStatus, InternalServerErrorException, Post } from '@nestjs/common';
import { Auth } from '@/apps/api/src/auth/decorators/auth.decorator';
import { CurrentUser } from '@/apps/api/src/common/decorators/current-user.decorator';
import type { AuthUser } from '@/libs/shared-types';
import { SubsService } from '@/apps/api/src/users/subscriptions/subs.service';
import { CreatePaymentSessionDto } from '@/apps/api/src/users/subscriptions/dto/create-payment-session.dto';

@ApiTags('subscriptions')
@Controller('user/subscribe')
export class SubsController {
  constructor(private readonly subsService: SubsService) {}

  @ApiCookieAuth('access_token')
  @ApiOperation({
    summary: 'Запросить оплату подписки',
    description: 'Создает платежную сессию и возвращает URL для оплаты.'
  })
  @ApiOkResponse({
    description: 'URL для оплаты',
    schema: { type: 'string' }
  })
  @ApiUnauthorizedResponse({ description: 'Отсутствует или недействителен access_token.' })
  @Auth()
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async payForSub(@CurrentUser() user: AuthUser, @Body() { renewal }: CreatePaymentSessionDto): Promise<string> {
    const URL: string | null = await this.subsService.createPaymentSession(user.id, renewal);
    if (!URL) {
      throw new InternalServerErrorException();
    }
    return URL;
  }
}
