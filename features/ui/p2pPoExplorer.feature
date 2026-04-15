@ui
Feature: P2P PO Explorer - header Tab Verification

 Background:
    Given user navigates to the application login page
    When user attempts login using "valid" username and "valid" password
    Given user navigates to P2P PO Explorer page

  @ui 
  Scenario: Verify first card details - Work Order Ingestion
    When user clicks on the arrow icon of the first available card
    And user clicks on the header tab
    Then user should verify the card title is "Work Order Ingestion"
    And user should verify and print the following details:
      | PO Number | PO Type | PO Sub Type | Revision | Date |
    And user should verify submit button is present

  @ui 
  Scenario: Verify PO Classification Details in header tab
    When user clicks on the arrow icon of the first available card
    And user clicks on the header tab
    Then user should verify PO Classification Details:
      | PO Sub Type | Supporting Documents | Edit Button |

  @ui
  Scenario: Verify and print vendor information
    When user clicks on the arrow icon of the first available card
    And user clicks on the header tab
    Then user should verify and print vendor information:
      | Vendor Name | Vendor Contact | Vendor Phone | Vendor Email | Vendor Address |

  @ui 
  Scenario: Verify and print buyer information
    When user clicks on the arrow icon of the first available card
    And user clicks on the header tab
    Then user should verify and print buyer information:
      | Buyer ORG | Buyer GSTIN | Buyer Address |

  @ui @smoke
  Scenario: Verify and print ship to and bill to details
    When user clicks on the arrow icon of the first available card
    And user clicks on the header tab
    Then user should verify and print ship to details:
      | Ship to Location | Ship to Address |
    And user should verify and print bill to details:
      | Bill to Location |

  @ui
  Scenario: Verify others section
    When user clicks on the arrow icon of the first available card
    And user clicks on the header tab
    Then user should verify others section:
      | Buyer Name | Instructions |

  @ui
  Scenario: Verify and print payment and terms
    When user clicks on the arrow icon of the first available card
    Then user should verify and print payment and terms:
      | Payment Terms | Currency |

  @ui
  Scenario: Verify account totals
    When user clicks on the arrow icon of the first available card
    Then user should verify account totals:
      | Sub Total | Total Tax | Grand Total |
    And user should verify that grand total equals sub total plus total tax

  @ui
  Scenario: Open all cards and verify details with for loop
    When user opens all cards one by one using a loop
    Then user should verify all the above details for each card
    And user should print verification results for each card
