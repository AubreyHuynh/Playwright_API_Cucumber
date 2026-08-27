import { setWorldConstructor, World, IWorldOptions } from '@cucumber/cucumber';
import { APIRequestContext } from '@playwright/test';
import { ApiClient } from '../api/clients/api-client';
import { AuthService } from '../api/services/auth.service';
import { BookingService } from '../api/services/booking.service';
import { HealthService } from '../api/services/health.service';
import { TokenManager } from '../core/token-manager';
import { ApiResponse } from '../core/api-response';
import { AuthRequest, AuthResponse } from '../api/models/auth.model';
import { Booking, CreateBookingPayload, CreateBookingRequest } from '../api/models/booking.model';

/**
 * Per-scenario state container. Cucumber constructs a fresh World for every
 * scenario, so nothing here leaks across scenarios or test workers — this
 * is what keeps the suite safe to run in parallel and in any order.
 *
 * Scenario state is optional by nature (a Given may or may not have run), so
 * every field has a matching `require*()` accessor. Steps use those instead
 * of non-null assertions (`!`) so a missing prerequisite fails with a
 * sentence explaining what is missing rather than a bare TypeError.
 */
export class ApiWorld extends World {
  // Infrastructure, wired up in Before hook
  requestContext!: APIRequestContext;
  apiClient!: ApiClient;
  authService!: AuthService;
  bookingService!: BookingService;
  healthService!: HealthService;
  tokenManager!: TokenManager;

  // Scenario-scoped state populated by step definitions
  response?: ApiResponse<unknown>;
  authRequest?: Partial<AuthRequest>;
  authResponse?: ApiResponse<AuthResponse>;
  bookingRequest?: CreateBookingPayload;
  /** Latest known state of the booking under test. */
  booking?: Booking;
  /** State of the booking as it was created, kept so update scenarios can prove what did *not* change. */
  originalBooking?: Booking;
  bookingId?: number | string;
  createdBookingIds: number[] = [];

  constructor(options: IWorldOptions) {
    super(options);
  }

  requireResponse(): ApiResponse<unknown> {
    if (!this.response) {
      throw new Error('No API response has been recorded. A "When" step must send a request first.');
    }
    return this.response;
  }

  requireAuthResponse(): ApiResponse<AuthResponse> {
    if (!this.authResponse) {
      throw new Error('No authentication response has been recorded. Request a token first.');
    }
    return this.authResponse;
  }

  requireBookingId(): number | string {
    if (this.bookingId === undefined) {
      throw new Error('No booking ID is available. A Given step must create or select a booking first.');
    }
    return this.bookingId;
  }

  requireBooking(): Booking {
    if (!this.booking) {
      throw new Error('No booking is available. A Given step must create a booking first.');
    }
    return this.booking;
  }

  requireOriginalBooking(): Booking {
    if (!this.originalBooking) {
      throw new Error('No original booking is available. A Given step must create a booking first.');
    }
    return this.originalBooking;
  }

  requireBookingRequest(): CreateBookingPayload {
    if (!this.bookingRequest) {
      throw new Error('No booking payload is available. A Given step must prepare booking data first.');
    }
    return this.bookingRequest;
  }

  requireValidBookingRequest(): CreateBookingRequest {
    const request = this.requireBookingRequest();
    if (!isCreateBookingRequest(request)) {
      throw new Error(
        'The current booking payload is intentionally malformed and cannot be compared as a valid booking.',
      );
    }
    return request;
  }

  /** Registers a booking for automatic cleanup in the After hook. */
  trackBooking(id: number): void {
    this.createdBookingIds.push(id);
  }

  /** Drops a booking the scenario already deleted, so cleanup does not delete it a second time. */
  forgetBooking(id: number | string): void {
    this.createdBookingIds = this.createdBookingIds.filter((tracked) => tracked !== Number(id));
  }
}

setWorldConstructor(ApiWorld);

function isCreateBookingRequest(value: CreateBookingPayload): value is CreateBookingRequest {
  if (value === null || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  const bookingdates = candidate.bookingdates as Record<string, unknown> | undefined;

  return (
    typeof candidate.firstname === 'string' &&
    typeof candidate.lastname === 'string' &&
    typeof candidate.totalprice === 'number' &&
    typeof candidate.depositpaid === 'boolean' &&
    bookingdates !== undefined &&
    typeof bookingdates.checkin === 'string' &&
    typeof bookingdates.checkout === 'string' &&
    (candidate.additionalneeds === undefined || typeof candidate.additionalneeds === 'string')
  );
}
