import { Before, After, BeforeAll, AfterAll, Status, ITestCaseHookParameter } from '@cucumber/cucumber';
import { request } from '@playwright/test';
import { ApiWorld } from '../world/api-world';
import { ApiClient } from '../api/clients/api-client';
import { AuthService } from '../api/services/auth.service';
import { BookingService } from '../api/services/booking.service';
import { HealthService } from '../api/services/health.service';
import { TokenManager } from '../core/token-manager';
import { config } from '../config/config';
import { logger } from '../utils/logger';
import { maskSensitive } from '../utils/sanitizer';

BeforeAll(async function () {
  logger.info(`Starting API test run against ${config.baseUrl} [env=${config.env}]`);
});

Before(async function (this: ApiWorld) {
  this.requestContext = await request.newContext({
    baseURL: config.baseUrl,
    timeout: config.timeout,
    extraHTTPHeaders: { Accept: 'application/json' },
  });

  this.apiClient = new ApiClient(this.requestContext);
  this.authService = new AuthService(this.apiClient);
  this.healthService = new HealthService(this.apiClient);
  this.tokenManager = new TokenManager(this.authService);
  this.bookingService = new BookingService(this.apiClient, this.tokenManager);
  this.createdBookingIds = [];
});

After(async function (this: ApiWorld, hookParameter: ITestCaseHookParameter) {
  await cleanupCreatedBookings(this);

  if (hookParameter.result?.status === Status.FAILED) {
    attachFailureDebugInfo(this, hookParameter.pickle.name);
  }

  await this.requestContext.dispose();
});

AfterAll(async function () {
  logger.info('API test run complete.');
});

async function cleanupCreatedBookings(world: ApiWorld): Promise<void> {
  for (const id of world.createdBookingIds) {
    try {
      await world.bookingService.deleteBooking(id);
      logger.debug(`Cleanup: deleted test booking ${id}`);
    } catch (error) {
      // Cleanup failures are logged, never allowed to mask the scenario's own result.
      logger.warn(`Cleanup: failed to delete test booking ${id}: ${(error as Error).message}`);
    }
  }
}

function attachFailureDebugInfo(world: ApiWorld, scenarioName: string): void {
  if (!world.response) {
    return;
  }

  const debugInfo = {
    scenario: scenarioName,
    lastResponse: {
      status: world.response.status,
      headers: maskSensitive(world.response.headers),
      body: maskSensitive(world.response.body),
      duration: world.response.duration,
    },
  };

  world.attach(JSON.stringify(debugInfo, null, 2), 'application/json');
}
