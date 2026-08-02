import {
  addDays,
  addHours,
  addMinutes,
  addSeconds,
  addYears,
  hoursToMilliseconds,
  isAfter,
  isBefore,
  minutesToMilliseconds
} from 'date-fns';

export class DateUtil {
  oneYear = 365 * 60 * 60 * 24 * 1000; //TODO

  static isExpired(expiredAt: Date): boolean {
    return !isAfter(expiredAt, new Date());
  }

  static isNotExpired(expiredAt: Date): boolean {
    return isAfter(expiredAt, new Date());
  }

  static isAfter(date: Date, dateToCompare: Date): boolean {
    return isAfter(date, dateToCompare);
  }

  static isOldEnough(birthDate: Date, years: number): boolean {
    return isBefore(addYears(birthDate, years), new Date());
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

  static daysToMilliseconds(days: number): number {
    return hoursToMilliseconds(days * 24);
  }

  static minutesToMilliseconds(minutes: number): number {
    return minutesToMilliseconds(minutes);
  }
}
