import { expect } from '@playwright/test';
import { ZodType } from 'zod';
import { ApiResponse } from './api-response';
import { SchemaValidationError } from './errors';
import { Booking } from '../api/models/booking.model';

export function expectStatus(response: ApiResponse<unknown>, expected: number): void {
  expect(
    response.status,
    `Expected HTTP ${expected} but received ${response.status}. Response body: ${JSON.stringify(response.body)}`,
  ).toBe(expected);
}

export function expectJsonResponse(response: ApiResponse<unknown>): void {
  expect(response.body, 'Expected a JSON response body but received none').toBeTruthy();
}

/**
 * Validates `data` against a Zod schema and returns the parsed, typed
 * value. Throws a framework-specific error (instead of a raw Zod error)
 * so schema failures are easy to distinguish from assertion failures.
 */
export function expectSchema<T>(schema: ZodType<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new SchemaValidationError(`Response failed schema validation: ${result.error.message}`);
  }
  return result.data;
}

export function expectBookingToMatch(actual: Booking, expected: Partial<Booking>): void {
  if (expected.firstname !== undefined) {
    expect(actual.firstname).toBe(expected.firstname);
  }
  if (expected.lastname !== undefined) {
    expect(actual.lastname).toBe(expected.lastname);
  }
  if (expected.totalprice !== undefined) {
    expect(actual.totalprice).toBe(expected.totalprice);
  }
  if (expected.depositpaid !== undefined) {
    expect(actual.depositpaid).toBe(expected.depositpaid);
  }
  if (expected.bookingdates !== undefined) {
    expect(actual.bookingdates.checkin).toBe(expected.bookingdates.checkin);
    expect(actual.bookingdates.checkout).toBe(expected.bookingdates.checkout);
  }
  if (expected.additionalneeds !== undefined) {
    expect(actual.additionalneeds).toBe(expected.additionalneeds);
  }
}
