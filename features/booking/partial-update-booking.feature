@api @booking
Feature: Partially update booking

  As a hotel administrator
  I want to update individual booking fields
  So that I can correct a single detail without resending the whole reservation

  @smoke
  Scenario: Successfully update only the guest first name
    Given a booking exists
    When I partially update the booking with a new firstname using a valid authentication token
    Then the booking should be updated successfully
    And the updated booking should have the new firstname
    And the other booking details should remain unchanged

  @regression
  Scenario: Successfully update only the total price
    Given a booking exists
    When I partially update the booking with a new total price using a valid authentication token
    Then the booking should be updated successfully
    And the updated booking should have the new total price

  @regression
  Scenario: Successfully update multiple fields at once
    Given a booking exists
    When I partially update the booking with a new firstname and total price using a valid authentication token
    Then the booking should be updated successfully
    And the updated booking should have the new firstname
    And the updated booking should have the new total price

  @regression @negative
  Scenario: Fail to partially update a booking with an invalid authentication token
    Given a booking exists
    When I partially update the booking with a new firstname using an invalid authentication token
    Then the update should be forbidden

  @regression @negative
  Scenario: Fail to partially update a booking without authentication
    Given a booking exists
    When I partially update the booking with a new firstname without providing authentication
    Then the update should be forbidden
