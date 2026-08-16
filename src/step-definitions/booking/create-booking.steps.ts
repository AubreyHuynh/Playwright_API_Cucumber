import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { BookingFactory } from '../../data/booking.factory';
import { CreateBookingRequest, CreateBookingResponse } from '../../api/models/booking.model';
import { createBookingResponseSchema } from '../../api/schemas/booking.schema';
import { expectStatus, expectSchema, expectBookingToMatch } from '../../core/assertions';
import { ApiResponse } from '../../core/api-response';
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
  this.response = await this.bookingService.createBooking(this.bookingRequest as CreateBookingRequest);
});

Then('the booking should be created successfully', function (this: ApiWorld) {
  expectStatus(this.response as ApiResponse<unknown>, 200);
  const body = expectSchema(createBookingResponseSchema, this.response!.body);
  this.bookingId = body.bookingid;
  this.booking = body.booking;
  this.createdBookingIds.push(body.bookingid);
});

Then('the created booking should contain the submitted information', function (this: ApiWorld) {
  expectBookingToMatch(this.booking!, this.bookingRequest!);
});

Then('the created booking should not have additional needs', function (this: ApiWorld) {
  expect(this.booking!.additionalneeds).toBeUndefined();
});

Then('the booking is created but the total price is discarded', function (this: ApiWorld) {
  expectStatus(this.response as ApiResponse<unknown>, 200);
  const body = this.response!.body as CreateBookingResponse;
  const totalprice: unknown = body.booking.totalprice;
  expect(totalprice).toBeNull();
  this.createdBookingIds.push(body.bookingid);
});

Then('the API should respond with an internal server error', function (this: ApiWorld) {
  expectStatus(this.response as ApiResponse<unknown>, 500);
});
