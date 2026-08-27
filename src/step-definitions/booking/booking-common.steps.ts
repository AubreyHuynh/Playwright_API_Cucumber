import { Given } from '@cucumber/cucumber';
import { BookingFactory } from '../../data/booking.factory';
import { Booking, CreateBookingResponse } from '../../api/models/booking.model';
import { createBookingResponseSchema } from '../../api/schemas/booking.schema';
import { ApiResponse } from '../../core/api-response';
import { expectStatus, expectSchema } from '../../core/assertions';
import { ApiWorld } from '../../world/api-world';
import { DELETE_SUCCESS_STATUS } from '../../api/api.constants';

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
  await createTrackedBooking(this, BookingFactory.createValidBooking());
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

/**
 * Creates a booking via the API and records it on the World, so steps that
 * merely need "some booking to exist" (here, and in get-booking-ids) don't
 * each re-implement the create-and-record sequence.
 */
export async function createTrackedBooking(
  world: ApiWorld,
  payload: Booking,
): Promise<CreateBookingResponse> {
  const response = await world.bookingService.createBooking(payload);
  return recordCreatedBooking(world, response, payload);
}

/**
 * Validates a create-booking response (status + schema) and records the
 * result on the World — the same bookkeeping a successful "When I create the
 * booking" step needs. `payload` is only supplied when the caller has one to
 * remember (e.g. `createTrackedBooking` above); the "booking created
 * successfully" Then step already has it recorded from the preceding Given.
 */
export function recordCreatedBooking(
  world: ApiWorld,
  response: ApiResponse<unknown>,
  payload?: Booking,
): CreateBookingResponse {
  expectStatus(response, 200);
  const body = expectSchema(createBookingResponseSchema, response.body);

  world.bookingId = body.bookingid;
  world.booking = body.booking;
  world.originalBooking = body.booking;
  if (payload) {
    world.bookingRequest = payload;
  }
  world.trackBooking(body.bookingid);

  return body;
}
