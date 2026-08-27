import { When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { ApiWorld } from '../../world/api-world';
import { INVALID_TOKEN } from '../../api/api.constants';

const NEW_FIRSTNAME = 'Updated';
const NEW_TOTAL_PRICE = 999;

When(
  'I partially update the booking with a new firstname using a valid authentication token',
  async function (this: ApiWorld) {
    this.response = await this.bookingService.partialUpdateBooking(this.requireBookingId(), {
      firstname: NEW_FIRSTNAME,
    });
  },
);

When(
  'I partially update the booking with a new total price using a valid authentication token',
  async function (this: ApiWorld) {
    this.response = await this.bookingService.partialUpdateBooking(this.requireBookingId(), {
      totalprice: NEW_TOTAL_PRICE,
    });
  },
);

When(
  'I partially update the booking with a new firstname and total price using a valid authentication token',
  async function (this: ApiWorld) {
    this.response = await this.bookingService.partialUpdateBooking(this.requireBookingId(), {
      firstname: NEW_FIRSTNAME,
      totalprice: NEW_TOTAL_PRICE,
    });
  },
);

When(
  'I partially update the booking with a new firstname using an invalid authentication token',
  async function (this: ApiWorld) {
    this.response = await this.bookingService.partialUpdateBooking(
      this.requireBookingId(),
      { firstname: NEW_FIRSTNAME },
      INVALID_TOKEN,
    );
  },
);

When(
  'I partially update the booking with a new firstname without providing authentication',
  async function (this: ApiWorld) {
    this.response = await this.bookingService.partialUpdateBooking(
      this.requireBookingId(),
      { firstname: NEW_FIRSTNAME },
      null,
    );
  },
);

Then('the updated booking should have the new firstname', function (this: ApiWorld) {
  expect(this.requireBooking().firstname).toBe(NEW_FIRSTNAME);
});

Then('the updated booking should have the new total price', function (this: ApiWorld) {
  expect(this.requireBooking().totalprice).toBe(NEW_TOTAL_PRICE);
});

/**
 * Compares against originalBooking (the state captured at creation) rather than
 * booking, which the preceding success step has already replaced with the PATCH
 * response. Every field the request did not touch is asserted, including the
 * nested dates and the optional additional needs.
 */
Then('the other booking details should remain unchanged', function (this: ApiWorld) {
  const updated = this.requireBooking();
  const original = this.requireOriginalBooking();

  expect(updated.lastname).toBe(original.lastname);
  expect(updated.totalprice).toBe(original.totalprice);
  expect(updated.depositpaid).toBe(original.depositpaid);
  expect(updated.bookingdates.checkin).toBe(original.bookingdates.checkin);
  expect(updated.bookingdates.checkout).toBe(original.bookingdates.checkout);
  expect(updated.additionalneeds).toBe(original.additionalneeds);
});
