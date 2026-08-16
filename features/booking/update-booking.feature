@api @booking
Feature: Update booking

  As a hotel administrator
  I want to fully update an existing booking
  So that reservation details stay accurate when a guest's plans change

  @smoke
  Scenario: Successfully update a booking with valid authentication
    Given a booking exists
    And I have new booking information to replace it with
    When I update the booking using a valid authentication token
    Then the booking should be updated successfully
    And the updated booking should contain the new information

  @regression @negative
  Scenario: Fail to update a booking with an invalid authentication token
    Given a booking exists
    And I have new booking information to replace it with
    When I update the booking using an invalid authentication token
    Then the update should be forbidden

  @regression @negative
  Scenario: Fail to update a booking without authentication
    Given a booking exists
    And I have new booking information to replace it with
    When I update the booking without providing authentication
    Then the update should be forbidden

  # Restful Booker responds with 405 Method Not Allowed instead of 404 when
  # the target booking does not exist. The scenario documents that actual
  # behavior rather than assuming a conventional "not found" response.
  @regression @negative
  Scenario: Attempt to update a booking that does not exist
    Given a booking ID that does not exist
    And I have new booking information to replace it with
    When I update the booking using a valid authentication token
    Then the API should respond that the method is not allowed
