import { faker } from '@faker-js/faker';
import { Booking, BookingDates } from '../api/models/booking.model';
import { getDateRange } from '../utils/date.utils';

function randomBookingDates(): BookingDates {
  return getDateRange(faker.number.int({ min: 1, max: 30 }), faker.number.int({ min: 1, max: 14 }));
}

function randomBooking(): Booking {
  return {
    firstname: faker.person.firstName(),
    lastname: faker.person.lastName(),
    totalprice: faker.number.int({ min: 50, max: 2000 }),
    depositpaid: faker.datatype.boolean(),
    bookingdates: randomBookingDates(),
    additionalneeds: faker.helpers.arrayElement(['Breakfast', 'Lunch', 'Dinner', 'WiFi', 'Late checkout']),
  };
}

/**
 * Fluent builder for readable, explicit test data. Starts from a random
 * valid booking so tests only need to specify the fields that matter to
 * the scenario at hand.
 */
export class BookingBuilder {
  private booking: Booking = randomBooking();

  withFirstName(firstname: string): this {
    this.booking.firstname = firstname;
    return this;
  }

  withLastName(lastname: string): this {
    this.booking.lastname = lastname;
    return this;
  }

  withPrice(totalprice: number): this {
    this.booking.totalprice = totalprice;
    return this;
  }

  withDeposit(depositpaid: boolean): this {
    this.booking.depositpaid = depositpaid;
    return this;
  }

  withBookingDates(bookingdates: BookingDates): this {
    this.booking.bookingdates = bookingdates;
    return this;
  }

  withAdditionalNeeds(additionalneeds: string | undefined): this {
    this.booking.additionalneeds = additionalneeds;
    return this;
  }

  build(): Booking {
    return { ...this.booking, bookingdates: { ...this.booking.bookingdates } };
  }
}

export const BookingFactory = {
  /** A fully valid, randomized booking; pass `overrides` to pin specific fields. */
  createValidBooking(overrides: Partial<Booking> = {}): Booking {
    return { ...new BookingBuilder().build(), ...overrides };
  },

  createBookingWithoutAdditionalNeeds(): Booking {
    return new BookingBuilder().withAdditionalNeeds(undefined).build();
  },
};
