/**
 * Single source of truth for API paths. Nothing outside this file should
 * contain a literal endpoint string.
 */
export const Endpoints = {
  ping: '/ping',
  auth: '/auth',
  bookings: '/booking',
  bookingById: (id: number | string): string => `/booking/${id}`,
};
