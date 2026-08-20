import { z } from 'zod';

export const bookingDatesSchema = z.object({
  checkin: z.string().min(1),
  checkout: z.string().min(1),
});

export const bookingSchema = z.object({
  firstname: z.string(),
  lastname: z.string(),
  totalprice: z.number(),
  depositpaid: z.boolean(),
  bookingdates: bookingDatesSchema,
  additionalneeds: z.string().optional(),
});

export const createBookingResponseSchema = z.object({
  bookingid: z.number(),
  booking: bookingSchema,
});

/**
 * Contract for the documented quirk where Restful Booker accepts a
 * non-numeric total price and stores `null` instead. Kept separate from
 * `bookingSchema` so the happy-path contract is not loosened to fit it.
 */
export const bookingWithDiscardedPriceSchema = bookingSchema.extend({
  totalprice: z.null(),
});

export const createBookingWithDiscardedPriceResponseSchema = z.object({
  bookingid: z.number(),
  booking: bookingWithDiscardedPriceSchema,
});

export const bookingIdsResponseSchema = z.array(
  z.object({
    bookingid: z.number(),
  }),
);
