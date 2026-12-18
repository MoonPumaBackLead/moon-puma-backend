import { Payment } from '@/libs/prisma';
import StripeConstructor from 'stripe';
import Response = StripeConstructor.Response;
import Session = StripeConstructor.Checkout.Session;

export interface PaymentsInterface {
  createCheckoutSession(payment: Payment, isAutoRenewed: boolean): Promise<Response<Session>>;
}

export const PAYMENT_SERVICE = Symbol('PaymentService');
