import { Given, When, Then } from '@cucumber/cucumber';
import { BookingFactory } from '../../data/booking.factory';
import { bookingSchema } from '../../api/schemas/booking.schema';
import { expectStatus, expectSchema, expectBookingToMatch } from '../../core/assertions';
import { ApiWorld } from '../../world/api-world';
import { INVALID_TOKEN } from '../../api/api.constants';

Given('I have new booking information to replace it with', function (this: ApiWorld) {
  this.bookingRequest = BookingFactory.createValidBooking();
});

When('I update the booking using a valid authentication token', async function (this: ApiWorld) {
  this.response = await this.bookingService.updateBooking(
    this.requireBookingId(),
    this.requireValidBookingRequest(),
  );
});

When('I update the booking using an invalid authentication token', async function (this: ApiWorld) {
  this.response = await this.bookingService.updateBooking(
    this.requireBookingId(),
    this.requireValidBookingRequest(),
    INVALID_TOKEN,
  );
});

When('I update the booking without providing authentication', async function (this: ApiWorld) {
  this.response = await this.bookingService.updateBooking(
    this.requireBookingId(),
    this.requireValidBookingRequest(),
    null,
  );
});

Then('the booking should be updated successfully', function (this: ApiWorld) {
  const response = this.requireResponse();
  expectStatus(response, 200);
  // `booking` is refreshed with the updated state, while `originalBooking` keeps
  // the pre-update state so unchanged-field assertions still have a baseline.
  this.booking = expectSchema(bookingSchema, response.body);
});

Then('the updated booking should contain the new information', function (this: ApiWorld) {
  expectBookingToMatch(this.requireBooking(), this.requireValidBookingRequest());
});

Then('the update should be forbidden', function (this: ApiWorld) {
  expectStatus(this.requireResponse(), 403);
});

Then('the API should respond that the method is not allowed', function (this: ApiWorld) {
  expectStatus(this.requireResponse(), 405);
});
