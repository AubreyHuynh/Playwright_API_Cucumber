import { When, Then } from '@cucumber/cucumber';
import { expectStatus } from '../core/assertions';
import { ApiWorld } from '../world/api-world';

When('I check the API health status', async function (this: ApiWorld) {
  this.response = await this.healthService.ping();
});

Then('the API should report that it is healthy', function (this: ApiWorld) {
  expectStatus(this.requireResponse(), 201);
});
