import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { ApiOperation } from '@nestjs/swagger';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @ApiOperation({
    summary: 'Версия приложения',
    description: 'Проверка текущей версии приложения на стенде.'
  })
  @Get('version-app')
  getVersion(): string {
    const appVersion = process.env.npm_package_version;
    return `Version: ${appVersion}`;
  }
}
