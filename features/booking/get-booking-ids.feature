@api @booking
Feature: Search booking IDs

  As a hotel administrator
  I want to search bookings using filters
  So that I can quickly locate reservations that match specific criteria

  @smoke
  Scenario: Retrieve the full list of booking IDs
    When I search for booking IDs without any filter
    Then the response should contain a list of booking IDs

  @regression
  Scenario: Filter booking IDs by first name
    Given a booking exists with firstname "Zenith" and lastname "Traveler"
    When I search for booking IDs with firstname "Zenith"
    Then the response should include the booking I created

  @regression
  Scenario: Filter booking IDs by last name
    Given a booking exists with firstname "Harbor" and lastname "Wren"
    When I search for booking IDs with lastname "Wren"
    Then the response should include the booking I created

  @regression
  Scenario: Filter booking IDs by first name and last name together
    Given a booking exists with firstname "Delta" and lastname "Foxtrot"
    When I search for booking IDs with firstname "Delta" and lastname "Foxtrot"
    Then the response should include the booking I created

  @regression
  Scenario: Filter booking IDs with Postman-style query parameters
    Given a booking exists with firstname "Postman" and lastname "Query"
    When I search for booking IDs with query parameters
      | key       | value                 | enabled |
      | firstname | {{booking.firstname}} | true    |
      | lastname  | Wrong                 | false   |
    Then the response should include the booking I created

  # Restful Booker's checkin filter is a known quirk: it does not match
  # bookings that were created with that exact checkin date. This scenario
  # documents the actual (broken) behavior rather than an idealized one.
  @regression @negative
  Scenario: Filtering booking IDs by checkin date does not return matches
    Given a booking exists with a known checkin and checkout date
    When I search for booking IDs with that checkin date
    Then the response should contain a list of booking IDs
    And the response should not include the booking I created

  @regression
  Scenario: Filtering booking IDs by checkout date includes the created booking
    Given a booking exists with a known checkin and checkout date
    When I search for booking IDs with that checkout date
    Then the response should include the booking I created

  # Combining checkin and checkout inherits the same known quirk as
  # filtering by checkin alone.
  @regression @negative
  Scenario: Filtering booking IDs by a checkin and checkout date range does not return matches
    Given a booking exists with a known checkin and checkout date
    When I search for booking IDs within that checkin and checkout date range
    Then the response should contain a list of booking IDs
    And the response should not include the booking I created
