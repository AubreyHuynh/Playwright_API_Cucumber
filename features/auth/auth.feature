@api @auth
Feature: Authentication

  As a client of the Restful Booker API
  I want to generate an authentication token
  So that I can perform authenticated booking operations

  @smoke
  Scenario: Successfully generate a token with valid credentials
    Given I have valid API credentials
    When I request an authentication token
    Then I should receive a valid authentication token

  @regression @negative
  Scenario: Fail to generate a token with an invalid username
    Given I have an invalid username
    When I request an authentication token
    Then the request should be rejected with bad credentials

  @regression @negative
  Scenario: Fail to generate a token with an invalid password
    Given I have an invalid password
    When I request an authentication token
    Then the request should be rejected with bad credentials

  @regression @negative
  Scenario: Fail to generate a token when the username is missing
    Given I do not provide a username
    When I request an authentication token
    Then the request should be rejected with bad credentials

  @regression @negative
  Scenario: Fail to generate a token when the password is missing
    Given I do not provide a password
    When I request an authentication token
    Then the request should be rejected with bad credentials
