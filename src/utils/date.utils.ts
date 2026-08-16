/**
 * Date helpers for booking payloads. Restful Booker expects "YYYY-MM-DD"
 * strings; dates are always generated relative to "today" so the suite
 * never relies on a fixed date that eventually falls into the past.
 */

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function getFutureDate(daysFromToday: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return toIsoDate(date);
}

export interface DateRange {
  checkin: string;
  checkout: string;
}

/**
 * Builds a valid checkin/checkout pair, guaranteeing checkout is always
 * after checkin regardless of the offsets supplied.
 */
export function getDateRange(checkinOffsetDays: number, stayLengthDays: number): DateRange {
  const stay = Math.max(1, stayLengthDays);
  return {
    checkin: getFutureDate(checkinOffsetDays),
    checkout: getFutureDate(checkinOffsetDays + stay),
  };
}
