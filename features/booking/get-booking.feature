@api @booking
Feature: Retrieve a booking

  As a hotel administrator
  I want to retrieve booking details
  So that I can confirm what has been reserved

  @smoke
  Scenario: Retrieve an existing booking by ID
    Given a booking exists
    When I retrieve the booking by its ID
    Then the booking details should be returned
    And the returned booking should match the booking that was created

  @regression @negative
  Scenario: Fail to retrieve a booking that does not exist
    Given a booking ID that does not exist
    When I retrieve the booking by its ID
    Then the API should respond that the booking was not found

  @regression @negative
  Scenario: Fail to retrieve a booking using an invalid booking ID
    Given an invalid, non-numeric booking ID
    When I retrieve the booking by its ID
    Then the API should respond that the booking was not found
