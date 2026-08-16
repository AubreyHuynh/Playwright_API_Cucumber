import { setWorldConstructor, World, IWorldOptions } from '@cucumber/cucumber';
import { APIRequestContext } from '@playwright/test';
import { ApiClient } from '../api/clients/api-client';
import { AuthService } from '../api/services/auth.service';
import { BookingService } from '../api/services/booking.service';
import { HealthService } from '../api/services/health.service';
import { TokenManager } from '../core/token-manager';
import { ApiResponse } from '../core/api-response';
import { AuthRequest, AuthResponse } from '../api/models/auth.model';
import { Booking, CreateBookingRequest } from '../api/models/booking.model';

/**
 * Per-scenario state container. Cucumber constructs a fresh World for every
 * scenario, so nothing here leaks across scenarios or test workers — this
 * is what keeps the suite safe to run in parallel and in any order.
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
  bookingRequest?: CreateBookingRequest;
  booking?: Booking;
  bookingId?: number | string;
  createdBookingIds: number[] = [];

  constructor(options: IWorldOptions) {
    super(options);
  }
}

setWorldConstructor(ApiWorld);
