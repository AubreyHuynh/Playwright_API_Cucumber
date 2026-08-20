import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { BookingFactory } from '../../data/booking.factory';
import {
  CreateBookingRequest,
  CreateBookingWithDiscardedPriceResponse,
} from '../../api/models/booking.model';
import {
  createBookingResponseSchema,
  createBookingWithDiscardedPriceResponseSchema,
} from '../../api/schemas/booking.schema';
import { expectStatus, expectSchema, expectBookingToMatch } from '../../core/assertions';
import { ApiWorld } from '../../world/api-world';

Given('I have valid booking information', function (this: ApiWorld) {
  this.bookingRequest = BookingFactory.createValidBooking();
});

Given(
  'I have valid booking information with deposit paid set to {string}',
  function (this: ApiWorld, depositPaid: string) {
    this.bookingRequest = BookingFactory.createValidBooking({ depositpaid: depositPaid === 'true' });
  },
);

Given('I have valid booking information without additional needs', function (this: ApiWorld) {
  this.bookingRequest = BookingFactory.createBookingWithoutAdditionalNeeds();
});

Given('I have booking information with a non-numeric total price', function (this: ApiWorld) {
  const booking = BookingFactory.createValidBooking();
  this.bookingRequest = { ...booking, totalprice: 'not-a-number' } as unknown as CreateBookingRequest;
});

Given('I have booking information missing the firstname field', function (this: ApiWorld) {
  const booking: Record<string, unknown> = { ...BookingFactory.createValidBooking() };
  delete booking.firstname;
  this.bookingRequest = booking as unknown as CreateBookingRequest;
});

Given('I have an empty booking request', function (this: ApiWorld) {
  this.bookingRequest = {} as CreateBookingRequest;
});

When('I create the booking', async function (this: ApiWorld) {
  this.response = await this.bookingService.createBooking(this.requireBookingRequest());
});

Then('the booking should be created successfully', function (this: ApiWorld) {
  const response = this.requireResponse();
  expectStatus(response, 200);

  const body = expectSchema(createBookingResponseSchema, response.body);
  this.bookingId = body.bookingid;
  this.booking = body.booking;
  this.originalBooking = body.booking;
  this.trackBooking(body.bookingid);
});

Then('the created booking should contain the submitted information', function (this: ApiWorld) {
  expectBookingToMatch(this.requireBooking(), this.requireBookingRequest());
});

Then('the created booking should not have additional needs', function (this: ApiWorld) {
  expect(this.requireBooking().additionalneeds).toBeUndefined();
});

Then('the booking is created but the total price is discarded', function (this: ApiWorld) {
  const response = this.requireResponse();
  expectStatus(response, 200);

  // Validated against the dedicated malformed-response contract, so the
  // discarded (null) price is asserted rather than cast away.
  const body: CreateBookingWithDiscardedPriceResponse = expectSchema(
    createBookingWithDiscardedPriceResponseSchema,
    response.body,
  );

  this.bookingId = body.bookingid;
  this.trackBooking(body.bookingid);
});

Then('the API should respond with an internal server error', function (this: ApiWorld) {
  expectStatus(this.requireResponse(), 500);
});
