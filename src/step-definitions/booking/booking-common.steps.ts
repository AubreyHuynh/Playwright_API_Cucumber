import { Given } from '@cucumber/cucumber';
import { BookingFactory } from '../../data/booking.factory';
import { CreateBookingResponse } from '../../api/models/booking.model';
import { ApiWorld } from '../../world/api-world';

/**
 * Shared prerequisite steps used across the get/update/patch/delete
 * booking features. Each scenario creates its own booking so scenarios
 * never depend on data left behind by another scenario.
 */
Given('a booking exists', async function (this: ApiWorld) {
  const payload = BookingFactory.createValidBooking();
  const response = await this.bookingService.createBooking(payload);
  const body = response.body as CreateBookingResponse;

  this.bookingId = body.bookingid;
  this.booking = body.booking;
  this.bookingRequest = payload;
  this.createdBookingIds.push(body.bookingid);
});

Given('a booking ID that does not exist', function (this: ApiWorld) {
  this.bookingId = 999999999;
});

Given('an invalid, non-numeric booking ID', function (this: ApiWorld) {
  this.bookingId = 'not-a-valid-id';
});
