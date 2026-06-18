import { CanActivate, ExecutionContext, ForbiddenException, Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@/apps/api/src/http/http.service';

@Injectable()
export class RecaptchaGuard implements CanActivate {
  constructor(
    @Inject('GoogleRecaptchaHttpService')
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const { body } = context.switchToHttp().getRequest();

    const { data } = await this.httpService.post<{ success: boolean }>(
      `/siteverify?response=${body.recaptchaValue}&secret=${this.configService.getOrThrow('RECAPTCHA_BACK_KEY')}`,
      null,
    );

    if (!data.success) {
      throw new ForbiddenException();
    }

    return true;
  }
}
