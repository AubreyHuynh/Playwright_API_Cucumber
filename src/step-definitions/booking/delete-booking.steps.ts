import { When, Then } from '@cucumber/cucumber';
import { expectStatus } from '../../core/assertions';
import { ApiResponse } from '../../core/api-response';
import { ApiWorld } from '../../world/api-world';

const INVALID_TOKEN = 'this-token-does-not-exist';

When('I delete the booking using a valid authentication token', async function (this: ApiWorld) {
  this.response = await this.bookingService.deleteBooking(this.bookingId!);
});

When('I delete the booking using an invalid authentication token', async function (this: ApiWorld) {
  this.response = await this.bookingService.deleteBooking(this.bookingId!, INVALID_TOKEN);
});

When('I delete the booking without providing authentication', async function (this: ApiWorld) {
  this.response = await this.bookingService.deleteBooking(this.bookingId!, null);
});

Then('the booking should be deleted successfully', function (this: ApiWorld) {
  // Restful Booker returns 201 Created (a known quirk) rather than 200/204 on delete.
  expectStatus(this.response as ApiResponse<unknown>, 201);
});

Then('the deletion should be forbidden', function (this: ApiWorld) {
  expectStatus(this.response as ApiResponse<unknown>, 403);
});

Then('the deleted booking can no longer be retrieved', async function (this: ApiWorld) {
  const getResponse = await this.bookingService.getBookingById(this.bookingId!);
  expectStatus(getResponse, 404);
});
