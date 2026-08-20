import { Given } from '@cucumber/cucumber';
import { BookingFactory } from '../../data/booking.factory';
import { createBookingResponseSchema } from '../../api/schemas/booking.schema';
import { expectStatus, expectSchema } from '../../core/assertions';
import { ApiWorld } from '../../world/api-world';

/** Restful Booker answers a successful DELETE with 201 Created rather than 200/204. */
const DELETE_SUCCESS_STATUS = 201;

/**
 * Shared prerequisite steps used across the get/update/patch/delete
 * booking features. Each scenario creates its own booking so scenarios
 * never depend on data left behind by another scenario.
 *
 * The prerequisite response is validated (status + schema) rather than cast:
 * a failed setup then fails on the Given with a clear message, instead of
 * surfacing later as a confusing assertion failure in the Then.
 */
Given('a booking exists', async function (this: ApiWorld) {
  const payload = BookingFactory.createValidBooking();
  const response = await this.bookingService.createBooking(payload);

  expectStatus(response, 200);
  const body = expectSchema(createBookingResponseSchema, response.body);

  this.bookingId = body.bookingid;
  this.booking = body.booking;
  this.originalBooking = body.booking;
  this.bookingRequest = payload;
  this.trackBooking(body.bookingid);
});

/**
 * Creates a booking and immediately deletes it, so the scenario runs against
 * an ID that provably does not exist. A hard-coded "large" ID would be
 * flaky — the public Restful Booker instance is shared, and any ID could be
 * taken by another client at any time.
 */
Given('a booking ID that does not exist', async function (this: ApiWorld) {
  const createResponse = await this.bookingService.createBooking(BookingFactory.createValidBooking());

  expectStatus(createResponse, 200);
  const created = expectSchema(createBookingResponseSchema, createResponse.body);

  const deleteResponse = await this.bookingService.deleteBooking(created.bookingid);
  expectStatus(deleteResponse, DELETE_SUCCESS_STATUS);

  // Deliberately not tracked for cleanup: the booking is already gone.
  this.bookingId = created.bookingid;
});

Given('an invalid, non-numeric booking ID', function (this: ApiWorld) {
  this.bookingId = 'not-a-valid-id';
});
