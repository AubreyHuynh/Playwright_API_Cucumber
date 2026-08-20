import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { config } from '../config/config';
import { expectStatus, expectSchema } from '../core/assertions';
import { authSuccessSchema, authFailureSchema } from '../api/schemas/auth.schema';
import { ApiWorld } from '../world/api-world';

Given('I have valid API credentials', function (this: ApiWorld) {
  this.authRequest = { username: config.username, password: config.password };
});

Given('I have an invalid username', function (this: ApiWorld) {
  this.authRequest = { username: 'not-a-real-user', password: config.password };
});

Given('I have an invalid password', function (this: ApiWorld) {
  this.authRequest = { username: config.username, password: 'not-the-real-password' };
});

Given('I do not provide a username', function (this: ApiWorld) {
  this.authRequest = { password: config.password };
});

Given('I do not provide a password', function (this: ApiWorld) {
  this.authRequest = { username: config.username };
});

When('I request an authentication token', async function (this: ApiWorld) {
  this.authResponse = await this.authService.authenticate(this.authRequest ?? {});
  this.response = this.authResponse;
});

Then('I should receive a valid authentication token', function (this: ApiWorld) {
  const response = this.requireAuthResponse();
  expectStatus(response, 200);

  const body = expectSchema(authSuccessSchema, response.body);
  expect(body.token.length).toBeGreaterThan(0);
});

Then('the request should be rejected with bad credentials', function (this: ApiWorld) {
  const response = this.requireAuthResponse();
  // Restful Booker answers 200 for rejected credentials; the failure is carried
  // in the body, so the failure contract is what has to be validated.
  expectStatus(response, 200);

  const body = expectSchema(authFailureSchema, response.body);
  expect(body.reason, 'Expected a rejection reason').toBeTruthy();
  expect(response.body.token, 'Expected no token to be issued').toBeUndefined();
});
