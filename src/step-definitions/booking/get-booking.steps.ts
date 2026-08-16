import { When, Then } from '@cucumber/cucumber';
import { Booking } from '../../api/models/booking.model';
import { expectStatus, expectBookingToMatch } from '../../core/assertions';
import { ApiResponse } from '../../core/api-response';
import { ApiWorld } from '../../world/api-world';

When('I retrieve the booking by its ID', async function (this: ApiWorld) {
  this.response = await this.bookingService.getBookingById(this.bookingId!);
});

Then('the booking details should be returned', function (this: ApiWorld) {
  expectStatus(this.response as ApiResponse<unknown>, 200);
});

Then('the returned booking should match the booking that was created', function (this: ApiWorld) {
  expectBookingToMatch(this.response!.body as Booking, this.booking!);
});

Then('the API should respond that the booking was not found', function (this: ApiWorld) {
  expectStatus(this.response as ApiResponse<unknown>, 404);
});
