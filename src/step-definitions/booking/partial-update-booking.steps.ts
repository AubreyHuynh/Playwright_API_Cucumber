import { When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { Booking } from '../../api/models/booking.model';
import { ApiWorld } from '../../world/api-world';

const INVALID_TOKEN = 'this-token-does-not-exist';
const NEW_FIRSTNAME = 'Updated';
const NEW_TOTAL_PRICE = 999;

When(
  'I partially update the booking with a new firstname using a valid authentication token',
  async function (this: ApiWorld) {
    this.response = await this.bookingService.partialUpdateBooking(this.bookingId!, { firstname: NEW_FIRSTNAME });
  },
);

When(
  'I partially update the booking with a new total price using a valid authentication token',
  async function (this: ApiWorld) {
    this.response = await this.bookingService.partialUpdateBooking(this.bookingId!, {
      totalprice: NEW_TOTAL_PRICE,
    });
  },
);

When(
  'I partially update the booking with a new firstname and total price using a valid authentication token',
  async function (this: ApiWorld) {
    this.response = await this.bookingService.partialUpdateBooking(this.bookingId!, {
      firstname: NEW_FIRSTNAME,
      totalprice: NEW_TOTAL_PRICE,
    });
  },
);

When(
  'I partially update the booking with a new firstname using an invalid authentication token',
  async function (this: ApiWorld) {
    this.response = await this.bookingService.partialUpdateBooking(
      this.bookingId!,
      { firstname: NEW_FIRSTNAME },
      INVALID_TOKEN,
    );
  },
);

When(
  'I partially update the booking with a new firstname without providing authentication',
  async function (this: ApiWorld) {
    this.response = await this.bookingService.partialUpdateBooking(this.bookingId!, { firstname: NEW_FIRSTNAME }, null);
  },
);

Then('the updated booking should have the new firstname', function (this: ApiWorld) {
  expect((this.response!.body as Booking).firstname).toBe(NEW_FIRSTNAME);
});

Then('the updated booking should have the new total price', function (this: ApiWorld) {
  expect((this.response!.body as Booking).totalprice).toBe(NEW_TOTAL_PRICE);
});

Then('the other booking details should remain unchanged', function (this: ApiWorld) {
  const updated = this.response!.body as Booking;
  expect(updated.lastname).toBe(this.booking!.lastname);
  expect(updated.totalprice).toBe(this.booking!.totalprice);
  expect(updated.depositpaid).toBe(this.booking!.depositpaid);
});
