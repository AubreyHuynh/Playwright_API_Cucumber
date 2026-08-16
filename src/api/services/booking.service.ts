import { ApiClient } from '../clients/api-client';
import { ApiResponse } from '../../core/api-response';
import { HeaderFactory } from '../../core/header.factory';
import { TokenManager } from '../../core/token-manager';
import { Endpoints } from '../endpoints/endpoints';
import {
  Booking,
  BookingFilter,
  BookingIdResponse,
  CreateBookingRequest,
  CreateBookingResponse,
  PartialUpdateBookingRequest,
  UpdateBookingRequest,
} from '../models/booking.model';

/**
 * A token argument on the write methods below has three meanings:
 *  - omitted            -> use the scenario's cached token (normal auth flow)
 *  - explicit string     -> use that exact token (e.g. a deliberately invalid one)
 *  - null                -> send no auth header at all (missing-auth scenarios)
 * This lets negative auth tests reuse the same service methods instead of
 * duplicating request logic.
 */
type TokenOverride = string | null | undefined;

export class BookingService {
  constructor(
    private readonly apiClient: ApiClient,
    private readonly tokenManager: TokenManager,
  ) {}

  async getBookingIds(filter?: BookingFilter): Promise<ApiResponse<BookingIdResponse[]>> {
    return this.apiClient.get<BookingIdResponse[]>(Endpoints.bookings, {
      headers: HeaderFactory.defaultHeaders(),
      params: filter as Record<string, string | number | boolean | undefined> | undefined,
    });
  }

  async getBookingById(id: number | string): Promise<ApiResponse<Booking>> {
    return this.apiClient.get<Booking>(Endpoints.bookingById(id), {
      headers: HeaderFactory.defaultHeaders(),
    });
  }

  async createBooking(payload: CreateBookingRequest): Promise<ApiResponse<CreateBookingResponse>> {
    return this.apiClient.post<CreateBookingResponse>(Endpoints.bookings, {
      headers: HeaderFactory.jsonHeaders(),
      data: payload,
    });
  }

  async updateBooking(
    id: number | string,
    payload: UpdateBookingRequest,
    token?: TokenOverride,
  ): Promise<ApiResponse<Booking>> {
    return this.apiClient.put<Booking>(Endpoints.bookingById(id), {
      headers: await this.resolveHeaders(token),
      data: payload,
    });
  }

  async partialUpdateBooking(
    id: number | string,
    payload: PartialUpdateBookingRequest,
    token?: TokenOverride,
  ): Promise<ApiResponse<Booking>> {
    return this.apiClient.patch<Booking>(Endpoints.bookingById(id), {
      headers: await this.resolveHeaders(token),
      data: payload,
    });
  }

  async deleteBooking(id: number | string, token?: TokenOverride): Promise<ApiResponse<string>> {
    return this.apiClient.delete<string>(Endpoints.bookingById(id), {
      headers: await this.resolveHeaders(token),
    });
  }

  private async resolveHeaders(token: TokenOverride): Promise<Record<string, string>> {
    if (token === null) {
      return HeaderFactory.jsonHeaders();
    }
    const resolvedToken = token ?? (await this.tokenManager.getToken());
    return HeaderFactory.authenticatedHeaders(resolvedToken);
  }
}
