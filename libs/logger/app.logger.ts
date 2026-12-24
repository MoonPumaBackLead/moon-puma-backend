import { Logger } from '@nestjs/common';

type LogMeta = unknown;

export class AppLogger extends Logger {
  error(message: any, ...optionalParams: any[]): void {
    super.error(message, ...optionalParams.map((p) => this.normalize(p)));
  }

  warn(message: any, ...optionalParams: any[]): void {
    super.warn(message, ...optionalParams.map((p) => this.normalize(p)));
  }

  log(message: any, ...optionalParams: any[]): void {
    super.log(message, ...optionalParams.map((p) => this.normalize(p)));
  }

  debug(message: any, ...optionalParams: any[]): void {
    super.debug(message, ...optionalParams.map((p) => this.normalize(p)));
  }

  verbose(message: any, ...optionalParams: any[]): void {
    super.verbose(message, ...optionalParams.map((p) => this.normalize(p)));
  }

  private normalize(value: LogMeta): string | undefined {
    if (value === undefined || value === null) return undefined;
    if (value instanceof Error) return value.stack ?? value.message;
    if (typeof value === 'string') return value;
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  }
}