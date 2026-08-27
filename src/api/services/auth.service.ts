import { ApiClient } from '../clients/api-client';
import { ApiResponse } from '../../core/api-response';
import { HeaderFactory } from '../../core/header.factory';
import { AuthenticationError } from '../../core/errors';
import { Endpoints } from '../endpoints/endpoints';
import { AuthRequest, AuthResponse } from '../models/auth.model';
import { config } from '../../config/config';
import { maskSensitive } from '../../utils/sanitizer';

export class AuthService {
  constructor(private readonly apiClient: ApiClient) {}

  /**
   * Raw call to /auth. Always resolves (never throws) so negative
   * scenarios — bad username, bad password, missing fields — can assert
   * on the actual response instead of catching an exception.
   */
  async authenticate(request: Partial<AuthRequest>): Promise<ApiResponse<AuthResponse>> {
    return this.apiClient.post<AuthResponse>(Endpoints.auth, {
      headers: HeaderFactory.jsonHeaders(),
      data: request,
    });
  }

  /**
   * Authenticates with the credentials configured for this environment and
   * returns a ready-to-use token. Throws `AuthenticationError` when the API
   * does not return one, so authenticated flows fail fast with a clear
   * cause instead of sending a request with an undefined cookie.
   */
  async createToken(): Promise<string> {
    const response = await this.authenticate({ username: config.username, password: config.password });

    if (response.status !== 200 || !response.body?.token) {
      throw new AuthenticationError(
        `Failed to obtain an auth token using configured credentials. ` +
          `Status: ${response.status}, Body: ${JSON.stringify(maskSensitive(response.body))}`,
      );
    }

    return response.body.token;
  }
}
