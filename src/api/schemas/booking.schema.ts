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

export const bookingIdsResponseSchema = z.array(
  z.object({
    bookingid: z.number(),
  }),
);
