@api @health @smoke
Feature: API health check

  As a QA engineer
  I want to verify the Restful Booker API is available
  So that I can trust the results of the rest of the test suite

  Scenario: The API is up and running
    When I check the API health status
    Then the API should report that it is healthy
