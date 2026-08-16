@api @booking
Feature: Create booking

  As a hotel administrator
  I want to create new bookings
  So that guest reservations are recorded in the system

  @smoke
  Scenario: Successfully create a booking with valid information
    Given I have valid booking information
    When I create the booking
    Then the booking should be created successfully
    And the created booking should contain the submitted information

  @regression
  Scenario Outline: Create a booking with different deposit values
    Given I have valid booking information with deposit paid set to "<depositPaid>"
    When I create the booking
    Then the booking should be created successfully
    And the created booking should contain the submitted information

    Examples:
      | depositPaid |
      | true        |
      | false       |

  @regression
  Scenario: Create a booking without optional additional needs
    Given I have valid booking information without additional needs
    When I create the booking
    Then the booking should be created successfully
    And the created booking should not have additional needs

  # Restful Booker is known to coerce an invalid data type instead of rejecting
  # the request outright. This scenario documents that behavior deliberately
  # rather than asserting an idealized validation response that does not occur.
  @regression @negative
  Scenario: Booking creation tolerates an invalid total price data type
    Given I have booking information with a non-numeric total price
    When I create the booking
    Then the booking is created but the total price is discarded

  # Restful Booker responds with a 500 Internal Server Error for malformed
  # payloads rather than a 400 Bad Request. The scenario captures the actual
  # contract instead of hiding the defect behind a generic negative check.
  @regression @negative
  Scenario: Reject booking creation when a required field is missing
    Given I have booking information missing the firstname field
    When I create the booking
    Then the API should respond with an internal server error

  @regression @negative
  Scenario: Reject booking creation with an empty request body
    Given I have an empty booking request
    When I create the booking
    Then the API should respond with an internal server error
