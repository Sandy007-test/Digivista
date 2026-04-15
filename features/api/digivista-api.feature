@api
Feature: User Authentication API

  Scenario: Successful user authentication
    When I authenticate with username "swapan" and password "Cps@1234"
    Then the authentication should be successful