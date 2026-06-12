import type { AuthUser } from '@/libs/shared-types';

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export {};
