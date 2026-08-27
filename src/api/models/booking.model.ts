import { QueryParams } from '../query-params/query-param.types';

export interface BookingDates {
  checkin: string;
  checkout: string;
}

export interface Booking {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: BookingDates;
  additionalneeds?: string;
}

export type CreateBookingRequest = Booking;

/**
 * Negative create-booking scenarios deliberately send malformed payloads to
 * document Restful Booker's behavior. Keep that input shape separate from the
 * valid `Booking` contract so response models and positive test data remain
 * strongly typed.
 */
export type InvalidCreateBookingRequest = Partial<Record<keyof Booking, unknown>>;

export type CreateBookingPayload = CreateBookingRequest | InvalidCreateBookingRequest;

export interface CreateBookingResponse {
  bookingid: number;
  booking: Booking;
}

/**
 * Restful Booker does not reject a non-numeric `totalprice`; it stores the
 * booking and returns `null` for that field. The malformed shape gets its
 * own model so the well-formed `Booking` contract stays honest — a `Booking`
 * always has a numeric price.
 */
export interface BookingWithDiscardedPrice extends Omit<Booking, 'totalprice'> {
  totalprice: null;
}

export interface CreateBookingWithDiscardedPriceResponse {
  bookingid: number;
  booking: BookingWithDiscardedPrice;
}

export type UpdateBookingRequest = Booking;

export type PartialUpdateBookingRequest = Partial<Booking>;

export interface BookingIdResponse {
  bookingid: number;
}

export type BookingFilter = QueryParams & {
  firstname?: string;
  lastname?: string;
  checkin?: string;
  checkout?: string;
};
