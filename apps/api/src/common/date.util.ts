import { isAfter, addSeconds, addMinutes, addHours, addDays } from 'date-fns';

export class DateUtil {
  static isExpired(expiredAt: Date): boolean {
    return !isAfter(expiredAt, new Date());
  }

  static isNotExpired(expiredAt: Date): boolean {
    return isAfter(expiredAt, new Date());
  }

  static fromNowInSeconds(seconds: number): Date {
    return addSeconds(new Date(), seconds);
  }

  static fromNowInMinutes(minutes: number): Date {
    return addMinutes(new Date(), minutes);
  }

  static fromNowInHours(hours: number): Date {
    return addHours(new Date(), hours);
  }

  static fromNowInDays(days: number): Date {
    return addDays(new Date(), days);
  }
}
