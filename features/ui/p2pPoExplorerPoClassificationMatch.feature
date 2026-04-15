@ui
Feature: P2P PO Explorer - PO Classification vs Left Document Match

  Background:
    Given user navigates to the application login page
    When user attempts login using "valid" username and "valid" password
    Given user navigates to P2P PO Explorer page

  @ui
  Scenario: Verify PO Classification values are present in left-side document
    When user clicks on the arrow icon of the first available card
    And user clicks on the header tab
    Then user should verify PO Classification values are present in left document:
      | PO Sub Type | Supporting Documents |
