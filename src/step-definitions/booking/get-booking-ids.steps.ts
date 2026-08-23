import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { BookingFactory } from '../../data/booking.factory';
import { getDateRange } from '../../utils/date.utils';
import { Booking } from '../../api/models/booking.model';
import { bookingIdsResponseSchema, createBookingResponseSchema } from '../../api/schemas/booking.schema';
import { expectStatus, expectSchema } from '../../core/assertions';
import { ApiWorld } from '../../world/api-world';

/**
 * Creates the booking a filter scenario searches for, validating the setup
 * response so a failed prerequisite fails here rather than as a confusing
 * "booking not in results" assertion later.
 */
async function createTrackedBooking(world: ApiWorld, payload: Booking): Promise<void> {
  const response = await world.bookingService.createBooking(payload);

  expectStatus(response, 200);
  const body = expectSchema(createBookingResponseSchema, response.body);

  world.bookingId = body.bookingid;
  world.booking = body.booking;
  world.originalBooking = body.booking;
  world.bookingRequest = payload;
  world.trackBooking(body.bookingid);
}

Given(
  'a booking exists with firstname {string} and lastname {string}',
  async function (this: ApiWorld, firstname: string, lastname: string) {
    await createTrackedBooking(this, BookingFactory.createValidBooking({ firstname, lastname }));
  },
);

Given('a booking exists with a known checkin and checkout date', async function (this: ApiWorld) {
  const bookingdates = getDateRange(300, 5);
  await createTrackedBooking(this, BookingFactory.createValidBooking({ bookingdates }));
});

When('I search for booking IDs without any filter', async function (this: ApiWorld) {
  this.response = await this.bookingService.getBookingIds();
});

When('I search for booking IDs with firstname {string}', async function (this: ApiWorld, firstname: string) {
  this.response = await this.bookingService.getBookingIds({ firstname });
});

When('I search for booking IDs with lastname {string}', async function (this: ApiWorld, lastname: string) {
  this.response = await this.bookingService.getBookingIds({ lastname });
});

When(
  'I search for booking IDs with firstname {string} and lastname {string}',
  async function (this: ApiWorld, firstname: string, lastname: string) {
    this.response = await this.bookingService.getBookingIds({ firstname, lastname });
  },
);

When('I search for booking IDs with that checkin date', async function (this: ApiWorld) {
  this.response = await this.bookingService.getBookingIds({
    checkin: this.requireValidBookingRequest().bookingdates.checkin,
  });
});

When('I search for booking IDs with that checkout date', async function (this: ApiWorld) {
  this.response = await this.bookingService.getBookingIds({
    checkout: this.requireValidBookingRequest().bookingdates.checkout,
  });
});

When('I search for booking IDs within that checkin and checkout date range', async function (this: ApiWorld) {
  const { checkin, checkout } = this.requireValidBookingRequest().bookingdates;
  this.response = await this.bookingService.getBookingIds({ checkin, checkout });
});

function returnedBookingIds(world: ApiWorld): number[] {
  const response = world.requireResponse();
  expectStatus(response, 200);
  return expectSchema(bookingIdsResponseSchema, response.body).map((entry) => entry.bookingid);
}

Then('the response should contain a list of booking IDs', function (this: ApiWorld) {
  const ids = returnedBookingIds(this);
  expect(Array.isArray(ids)).toBe(true);
});

Then('the response should include the booking I created', function (this: ApiWorld) {
  expect(returnedBookingIds(this)).toContain(this.requireBookingId());
});

Then('the response should not include the booking I created', function (this: ApiWorld) {
  expect(returnedBookingIds(this)).not.toContain(this.requireBookingId());
});
