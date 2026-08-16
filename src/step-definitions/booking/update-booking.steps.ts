import { Given, When, Then } from '@cucumber/cucumber';
import { BookingFactory } from '../../data/booking.factory';
import { Booking } from '../../api/models/booking.model';
import { expectStatus, expectBookingToMatch } from '../../core/assertions';
import { ApiResponse } from '../../core/api-response';
import { ApiWorld } from '../../world/api-world';

const INVALID_TOKEN = 'this-token-does-not-exist';

Given('I have new booking information to replace it with', function (this: ApiWorld) {
  this.bookingRequest = BookingFactory.createValidBooking();
});

When('I update the booking using a valid authentication token', async function (this: ApiWorld) {
  this.response = await this.bookingService.updateBooking(this.bookingId!, this.bookingRequest!);
});

When('I update the booking using an invalid authentication token', async function (this: ApiWorld) {
  this.response = await this.bookingService.updateBooking(this.bookingId!, this.bookingRequest!, INVALID_TOKEN);
});

When('I update the booking without providing authentication', async function (this: ApiWorld) {
  this.response = await this.bookingService.updateBooking(this.bookingId!, this.bookingRequest!, null);
});

Then('the booking should be updated successfully', function (this: ApiWorld) {
  expectStatus(this.response as ApiResponse<unknown>, 200);
  this.booking = this.response!.body as Booking;
});

Then('the updated booking should contain the new information', function (this: ApiWorld) {
  expectBookingToMatch(this.booking!, this.bookingRequest!);
});

Then('the update should be forbidden', function (this: ApiWorld) {
  expectStatus(this.response as ApiResponse<unknown>, 403);
});

Then('the API should respond that the method is not allowed', function (this: ApiWorld) {
  expectStatus(this.response as ApiResponse<unknown>, 405);
});
