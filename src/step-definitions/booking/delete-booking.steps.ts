import { When, Then } from '@cucumber/cucumber';
import { expectStatus } from '../../core/assertions';
import { ApiWorld } from '../../world/api-world';
import { DELETE_SUCCESS_STATUS, INVALID_TOKEN } from '../../api/api.constants';

When('I delete the booking using a valid authentication token', async function (this: ApiWorld) {
  this.response = await this.bookingService.deleteBooking(this.requireBookingId());
});

When('I delete the booking using an invalid authentication token', async function (this: ApiWorld) {
  this.response = await this.bookingService.deleteBooking(this.requireBookingId(), INVALID_TOKEN);
});

When('I delete the booking without providing authentication', async function (this: ApiWorld) {
  this.response = await this.bookingService.deleteBooking(this.requireBookingId(), null);
});

Then('the booking should be deleted successfully', function (this: ApiWorld) {
  // Restful Booker returns 201 Created (a known quirk) rather than 200/204 on delete.
  expectStatus(this.requireResponse(), DELETE_SUCCESS_STATUS);
  // The scenario already removed it, so cleanup must not delete it a second time.
  this.forgetBooking(this.requireBookingId());
});

Then('the deletion should be forbidden', function (this: ApiWorld) {
  expectStatus(this.requireResponse(), 403);
});

Then('the deleted booking can no longer be retrieved', async function (this: ApiWorld) {
  const getResponse = await this.bookingService.getBookingById(this.requireBookingId());
  expectStatus(getResponse, 404);
});
