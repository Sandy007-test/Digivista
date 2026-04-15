@ui
Feature: P2P PO Explorer - Count Cards

  Background:
    Given user navigates to the application login page
    When user attempts login using "valid" username and "valid" password
    Given user navigates to P2P PO Explorer page

  @ui 
  Scenario: Count, verify details, and print total number of cards on the P2P PO Explorer page
    When user counts the total number of cards on the page
    Then user should verify and print details for all cards including:
      | card_title | icons | date | calendar_logo | vendor_name | currency | grand_total |
