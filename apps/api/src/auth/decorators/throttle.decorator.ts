import { applyDecorators, UseGuards } from '@nestjs/common';
import { Throttle, ThrottlerGuard, ThrottlerOptions } from '@nestjs/throttler';

const DEFAULT_RATE_LIMIT: ThrottlerOptions = { ttl: 60_000, limit: 5 };

export function RateLimit(options: ThrottlerOptions = DEFAULT_RATE_LIMIT) {
  return applyDecorators(
    UseGuards(ThrottlerGuard),
    Throttle({ default: options }),
  );
}
