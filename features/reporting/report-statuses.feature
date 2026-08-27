@report-demo
Feature: Report status examples

  These synthetic scenarios demonstrate each report status without calling
  the external API. The report-demo profile runs them separately from the
  normal test suite.

  Scenario: Passed scenario example
    Given a passing report example

  Scenario: Failed scenario example
    Given a failing report example

  Scenario: Skipped scenario example
    Given a skipped report example
