import { AuthService } from '../api/services/auth.service';

/**
 * Memoizes a single token for the lifetime of the instance that owns it.
 *
 * Lifecycle strategy: one TokenManager is created per scenario (see
 * src/hooks/hooks.ts), living only inside that scenario's World. This
 * gives two properties at once:
 *  - Within a scenario, authenticated calls share one token instead of
 *    calling /auth before every request.
 *  - Across scenarios/workers, there is no shared mutable state, so
 *    parallel execution never races on a module-level token cache.
 */
export class TokenManager {
  private tokenPromise: Promise<string> | null = null;

  constructor(private readonly authService: AuthService) {}

  async getToken(): Promise<string> {
    if (!this.tokenPromise) {
      this.tokenPromise = this.authService.createToken();
    }
    return this.tokenPromise;
  }

  reset(): void {
    this.tokenPromise = null;
  }
}
