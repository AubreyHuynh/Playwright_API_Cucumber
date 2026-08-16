import { ApiClient } from '../clients/api-client';
import { ApiResponse } from '../../core/api-response';
import { Endpoints } from '../endpoints/endpoints';

export class HealthService {
  constructor(private readonly apiClient: ApiClient) {}

  async ping(): Promise<ApiResponse<string>> {
    return this.apiClient.get<string>(Endpoints.ping);
  }
}
