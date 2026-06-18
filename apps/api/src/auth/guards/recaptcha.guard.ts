// recaptcha.guard.ts
import { CanActivate, ExecutionContext, ForbiddenException, Inject, Injectable } from '@nestjs/common';
import { HttpService } from '@/apps/api/src/http/http.service';

@Injectable()
export class RecaptchaGuard implements CanActivate {
  constructor(
    @Inject('CustomHttpService')
    private readonly httpService: HttpService
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const { body } = context.switchToHttp().getRequest();

    const { data } = await this.httpService.post<{ success: boolean }>(
      `https://www.google.com/recaptcha/api/siteverify?response=${body.recaptchaValue}&secret=${process.env.RECAPTCHA_BACK_KEY}`,
      null,
    );

    console.log(data);

    if (!data.success) {
      throw new ForbiddenException();
    }

    return true;
  }
}
