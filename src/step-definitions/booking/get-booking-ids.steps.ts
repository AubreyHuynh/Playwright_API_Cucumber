import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { BookingFactory } from '../../data/booking.factory';
import { getDateRange } from '../../utils/date.utils';
import { BookingIdResponse, CreateBookingResponse } from '../../api/models/booking.model';
import { bookingIdsResponseSchema } from '../../api/schemas/booking.schema';
import { expectStatus, expectSchema } from '../../core/assertions';
import { ApiResponse } from '../../core/api-response';
import { ApiWorld } from '../../world/api-world';

Given(
  'a booking exists with firstname {string} and lastname {string}',
  async function (this: ApiWorld, firstname: string, lastname: string) {
    const payload = BookingFactory.createValidBooking({ firstname, lastname });
    const response = await this.bookingService.createBooking(payload);
    const body = response.body as CreateBookingResponse;

    this.bookingId = body.bookingid;
    this.bookingRequest = payload;
    this.createdBookingIds.push(body.bookingid);
  },
);

Given('a booking exists with a known checkin and checkout date', async function (this: ApiWorld) {
  const bookingdates = getDateRange(300, 5);
  const payload = BookingFactory.createValidBooking({ bookingdates });
  const response = await this.bookingService.createBooking(payload);
  const body = response.body as CreateBookingResponse;

  this.bookingId = body.bookingid;
  this.bookingRequest = payload;
  this.createdBookingIds.push(body.bookingid);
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
    checkin: this.bookingRequest!.bookingdates.checkin,
  });
});

When('I search for booking IDs with that checkout date', async function (this: ApiWorld) {
  this.response = await this.bookingService.getBookingIds({
    checkout: this.bookingRequest!.bookingdates.checkout,
  });
});

When('I search for booking IDs within that checkin and checkout date range', async function (this: ApiWorld) {
  const { checkin, checkout } = this.bookingRequest!.bookingdates;
  this.response = await this.bookingService.getBookingIds({ checkin, checkout });
});

Then('the response should contain a list of booking IDs', function (this: ApiWorld) {
  expectStatus(this.response as ApiResponse<unknown>, 200);
  const ids = expectSchema(bookingIdsResponseSchema, this.response!.body);
  expect(Array.isArray(ids)).toBe(true);
});

Then('the response should include the booking I created', function (this: ApiWorld) {
  const ids = (this.response!.body as BookingIdResponse[]).map((entry) => entry.bookingid);
  expect(ids).toContain(this.bookingId);
});

Then('the response should not include the booking I created', function (this: ApiWorld) {
  const ids = (this.response!.body as BookingIdResponse[]).map((entry) => entry.bookingid);
  expect(ids).not.toContain(this.bookingId);
});
