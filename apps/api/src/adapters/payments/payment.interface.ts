export interface PaymentService {
  getLink(path: string): string;
  uploadImage(name: string, image: Buffer): Promise<string>;
  delete(path: string): Promise<boolean>;
  deleteAll(): Promise<boolean>;
}

export const PAYMENT_SERVICE = Symbol('PaymentService');
