import { DataTable, Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { BookingFactory } from '../../data/booking.factory';
import { getDateRange } from '../../utils/date.utils';
import { bookingIdsResponseSchema } from '../../api/schemas/booking.schema';
import { expectStatus, expectSchema } from '../../core/assertions';
import { buildQueryParams } from '../../api/query-params/query-param.builder';
import { QueryParamValue } from '../../api/query-params/query-param.types';
import { ApiWorld } from '../../world/api-world';
import { createTrackedBooking } from './booking-common.steps';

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

When('I search for booking IDs with query parameters', async function (this: ApiWorld, table: DataTable) {
  const params = buildQueryParams(table.hashes(), {
    resolveValue: (name) => resolveBookingQueryValue(this, name),
  });
  this.response = await this.bookingService.getBookingIds(params);
});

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

function resolveBookingQueryValue(world: ApiWorld, name: string): QueryParamValue {
  const booking = world.requireBooking();

  switch (name) {
    case 'booking.id':
    case 'bookingId':
      return world.requireBookingId();
    case 'booking.firstname':
      return booking.firstname;
    case 'booking.lastname':
      return booking.lastname;
    case 'booking.totalprice':
      return booking.totalprice;
    case 'booking.depositpaid':
      return booking.depositpaid;
    case 'booking.additionalneeds':
      return booking.additionalneeds;
    case 'booking.bookingdates.checkin':
    case 'bookingdates.checkin':
      return booking.bookingdates.checkin;
    case 'booking.bookingdates.checkout':
    case 'bookingdates.checkout':
      return booking.bookingdates.checkout;
    default:
      throw new Error(`Unsupported query parameter token "{{${name}}}".`);
  }
}
