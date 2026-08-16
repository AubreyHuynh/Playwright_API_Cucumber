@api @booking
Feature: Delete booking

  As a hotel administrator
  I want to delete a booking
  So that cancelled reservations no longer appear in the system

  @smoke
  Scenario: Successfully delete a booking with valid authentication
    Given a booking exists
    When I delete the booking using a valid authentication token
    Then the booking should be deleted successfully
    And the deleted booking can no longer be retrieved

  @regression @negative
  Scenario: Fail to delete a booking with an invalid authentication token
    Given a booking exists
    When I delete the booking using an invalid authentication token
    Then the deletion should be forbidden

  @regression @negative
  Scenario: Fail to delete a booking without authentication
    Given a booking exists
    When I delete the booking without providing authentication
    Then the deletion should be forbidden

  # Restful Booker responds with 405 Method Not Allowed instead of 404 when
  # the target booking does not exist. The scenario documents that actual
  # behavior rather than assuming a conventional "not found" response.
  @regression @negative
  Scenario: Attempt to delete a booking that does not exist
    Given a booking ID that does not exist
    When I delete the booking using a valid authentication token
    Then the API should respond that the method is not allowed
