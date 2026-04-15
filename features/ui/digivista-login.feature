@ui
Feature: Digivista Portal - Login Verification

  @ui
  Scenario Outline: Verify login behavior for credential combinations
    Given user navigates to the application login page
    When user attempts login using "<username_input>" username and "<password_input>" password
    Then login outcome should be "<outcome>" with message "<message>"

    Examples:
      | username_input | password_input | outcome | message                                  |
      | valid          | valid          | success | Successfully logged in                                    |
      | invalid        | valid          | failure | Invalid Username                         |
      | valid          | invalid        | failure | Invalid Password                         |
      | empty          | empty          | failure | Username and password are required       |
