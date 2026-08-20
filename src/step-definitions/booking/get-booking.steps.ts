import { When, Then } from '@cucumber/cucumber';
import { bookingSchema } from '../../api/schemas/booking.schema';
import { expectStatus, expectSchema, expectBookingToMatch } from '../../core/assertions';
import { ApiWorld } from '../../world/api-world';

When('I retrieve the booking by its ID', async function (this: ApiWorld) {
  this.response = await this.bookingService.getBookingById(this.requireBookingId());
});

Then('the booking details should be returned', function (this: ApiWorld) {
  const response = this.requireResponse();
  expectStatus(response, 200);
  // Contract check: the retrieved booking must satisfy the booking schema,
  // not merely arrive with a 200.
  this.booking = expectSchema(bookingSchema, response.body);
});

Then('the returned booking should match the booking that was created', function (this: ApiWorld) {
  expectBookingToMatch(this.requireBooking(), this.requireOriginalBooking());
});

Then('the API should respond that the booking was not found', function (this: ApiWorld) {
  expectStatus(this.requireResponse(), 404);
});
