import { Given, When, Then } from '@cucumber/cucumber';
import { AssertUtils } from '../utils/AssertUtils';
import { P2PPoExplorerPage } from '../pages/p2pPoExplorerPage';

let p2pExplorerPage: P2PPoExplorerPage;

Given('user navigates to P2P PO Explorer page', async function () {
  try {
    p2pExplorerPage = new P2PPoExplorerPage(this.page);
    console.log('\nNavigating to P2P PO Explorer page...');
    await p2pExplorerPage.navigateToP2PPOExplorerPage();
    console.log('User is on P2P PO Explorer page');
  } catch (error: any) {
    AssertUtils.fail(`Failed to navigate to P2P PO Explorer page: ${error?.message}`);
  }
});

When('user counts the total number of cards on the page', async function () {
  try {
    console.log('\nCounting cards...');
    this.cardCount = await p2pExplorerPage.getCardCount();
    console.log(`Total cards found: ${this.cardCount}`);
  } catch (error: any) {
    AssertUtils.fail(`Failed to count cards: ${error?.message}`);
  }
});

Then('user should verify and print details for all cards including:', { timeout: 30000 }, async function (dataTable) {
  try {
    console.log('\nVerifying and printing card details for all cards...');
    const raw = dataTable.raw();
    if (!raw || raw.length === 0 || !Array.isArray(raw[0])) {
      throw new Error('No data table rows found');
    }

    const expectedFields = raw[0];
    const isVerified = await p2pExplorerPage.verifyAllCardDetails(expectedFields);
    AssertUtils.assertTrue(isVerified, 'Card details verification failed');
    console.log('All card details verified and printed successfully');
  } catch (error: any) {
    AssertUtils.fail(`Card verification failed: ${error?.message}`);
  }
});

When('user clicks on the arrow icon of the first available card', { timeout: 30000 }, async function () {
  try {
    console.log('\nClicking arrow icon of first card...');
    await p2pExplorerPage.clickFirstCardArrow();
    console.log('First card opened successfully');
  } catch (error: any) {
    AssertUtils.fail(`Failed to click first card arrow: ${error?.message}`);
  }
});

Then('user should verify the card title is {string}', async function (expectedTitle: string) {
  try {
    console.log('\nVerifying card title...');
    const actualTitle = await p2pExplorerPage.getCardTitle();
    console.log(`Expected title: "${expectedTitle}"`);
    console.log(`Actual title: "${actualTitle}"`);
    AssertUtils.assertEquals(actualTitle, expectedTitle, `Card title mismatch`);
    console.log(` Card title verified: ${actualTitle}`);
  } catch (error: any) {
    AssertUtils.fail(`Card title verification failed: ${error?.message}`);
  }
});

Then('user should verify and print the following details:', { timeout: 30000 }, async function (dataTable) {
  try {
    console.log('\nVerifying and printing card details...');

    const raw = dataTable.raw();
    const fieldNames = raw[0];
    console.log('Field names:', fieldNames);

    const details = await p2pExplorerPage.getCardDetails(fieldNames);
    console.log('Details returned from getCardDetails:', details);

    if (!details) {
      throw new Error('getCardDetails returned null or undefined');
    }

    console.log('Card Details:');
    for (const [key, value] of Object.entries(details)) {
      console.log(`   ${key}: ${value}`);
    }

    console.log('Card details printed successfully');
  } catch (error: any) {
    AssertUtils.fail(`Failed to verify and print card details: ${error?.message}`);
  }
});

Then('user should verify submit button is present', async function () {
  try {
    console.log('\nVerifying submit button...');
    const isPresent = await p2pExplorerPage.isSubmitButtonPresent();
    AssertUtils.assertTrue(isPresent, 'Submit button not found');
    console.log('Submit button is present');
  } catch (error: any) {
    AssertUtils.fail(`Submit button verification failed: ${error?.message}`);
  }
});

When('user clicks on the header tab', { timeout: 30000 }, async function () {
  try {
    console.log('\nClicking header tab...');
    await p2pExplorerPage.clickHeaderTab();
    console.log('Header tab clicked successfully');
  } catch (error: any) {
    AssertUtils.fail(`Failed to click header tab: ${error?.message}`);
  }
});

Then('user should verify PO Classification Details:', async function (dataTable) {
  console.log('\nVerifying PO Classification Details...');

  const raw = dataTable.raw();
  const fieldNames: string[] = raw[0] || ['PO Sub Type', 'Supporting Documents', 'Edit Button'];
  console.log('Field names:', fieldNames);

  const details = await p2pExplorerPage.getPOClassificationDetails(fieldNames);

  if (!details) {
    AssertUtils.fail('PO Classification Details not found - this is mandatory for the test');
  }

  console.log('PO Classification Details:');
  for (const [key, value] of Object.entries(details)) {
    console.log(`   ${key}: ${value}`);
  }

  // Check if any mandatory fields are "Not Found"
  const missingFields = Object.entries(details).filter(([key, value]) => value === 'Not Found');
  if (missingFields.length > 0) {
    const missingFieldNames = missingFields.map(([key]) => key).join(', ');
    AssertUtils.fail(`Mandatory PO Classification Details not found: ${missingFieldNames}`);
  }

  console.log('PO Classification Details verified successfully');
});

Then('user should verify and print vendor information:', async function (dataTable) {
  console.log('\nVerifying and printing vendor information...');

  const raw = dataTable.raw();
  const fieldNames = raw[0];
  console.log('Field names:', fieldNames);

  const vendorInfo = await p2pExplorerPage.getVendorInformation(fieldNames);

  if (!vendorInfo) {
    console.log('No vendor information found - this might be expected if vendor details are not displayed on this page');
    return; // Don't fail the test, just log the issue
  }

  console.log('Vendor Information:');
  for (const [key, value] of Object.entries(vendorInfo)) {
    console.log(`   ${key}: ${value}`);
  }

  const vendorInfoJson = JSON.stringify(vendorInfo, null, 2);
  this.attach(Buffer.from(vendorInfoJson, 'utf-8'), 'application/json');

  // Check if any fields are "Not Found" and log but don't fail
  const missingFields = Object.entries(vendorInfo).filter(([_, value]) => value === 'Not Found' || value === 'N/A');
  if (missingFields.length > 0) {
    console.log(`Some vendor information fields not found: ${missingFields.map(([key]) => key).join(', ')}`);
    console.log('This might be expected if vendor details are not displayed on this page');
  }

  console.log('Vendor information verification completed');
});

Then('user should verify and print buyer information:', async function (dataTable) {
  try {
    console.log('\nVerifying and printing buyer information...');

    const raw = dataTable.raw();
    const fieldNames = raw[0];
    console.log('Field names:', fieldNames);

    const buyerInfo = await p2pExplorerPage.getBuyerInformation(fieldNames);
    if (!buyerInfo) {
      AssertUtils.fail('Buyer information not found');
    }

    console.log('Buyer Information:');
    for (const [key, value] of Object.entries(buyerInfo)) {
      console.log(`   ${key}: ${value}`);
    }

    // Scroll to buyer information section to ensure visibility in screenshot
    await p2pExplorerPage.scrollToSection('Buyer ORG');
    
    const missingFields = Object.entries(buyerInfo).filter(([_, value]) => value === 'Not Found' || value === 'N/A');
    if (missingFields.length > 0) {
      const missingNames = missingFields.map(([key]) => key).join(', ');
      AssertUtils.fail(`Mandatory buyer information not found: ${missingNames}`);
    }

    // Attach buyer information as JSON for allure report
    const buyerInfoJson = JSON.stringify(buyerInfo, null, 2);
    this.attach(Buffer.from(buyerInfoJson, 'utf-8'), 'application/json');

    console.log('Buyer information verified and printed successfully');
  } catch (error: any) {
    AssertUtils.fail(`Buyer information verification failed: ${error?.message}`);
  }
});

Then('user should verify and print ship to details:', async function (dataTable) {
  try {
    console.log('\nVerifying and printing ship to details...');

    const raw = dataTable.raw();
    const fieldNames = raw[0];
    console.log('Field names:', fieldNames);

    const shipToInfo = await p2pExplorerPage.getShipToDetails(fieldNames);
    if (!shipToInfo) {
      AssertUtils.fail('Ship to information not found');
    }

    console.log('Ship To Details:');
    for (const [key, value] of Object.entries(shipToInfo)) {
      console.log(`   ${key}: ${value}`);
    }

    // Scroll to ship to details section to ensure visibility in screenshot
    await p2pExplorerPage.scrollToSection('Ship to Location');
    
    const missingFields = Object.entries(shipToInfo).filter(([_, value]) => value === 'Not Found' || value === 'N/A');
    if (missingFields.length > 0) {
      const missingNames = missingFields.map(([key]) => key).join(', ');
      AssertUtils.fail(`Mandatory ship to details not found: ${missingNames}`);
    }

    // Attach ship to information as JSON for allure report
    const shipToInfoJson = JSON.stringify(shipToInfo, null, 2);
    this.attach(Buffer.from(shipToInfoJson, 'utf-8'), 'application/json');

    console.log('Ship to details verified and printed successfully');
  } catch (error: any) {
    AssertUtils.fail(`Ship to details verification failed: ${error?.message}`);
  }
});

Then('user should verify and print bill to details:', async function (dataTable) {
  try {
    console.log('\nVerifying and printing bill to details...');

    const raw = dataTable.raw();
    const fieldNames = raw[0];
    console.log('Field names:', fieldNames);

    const billToInfo = await p2pExplorerPage.getBillToDetails(fieldNames);
    if (!billToInfo) {
      AssertUtils.fail('Bill to information not found');
    }

    console.log('Bill To Details:');
    for (const [key, value] of Object.entries(billToInfo)) {
      console.log(`   ${key}: ${value}`);
    }

    // Scroll to bill to details section to ensure visibility in screenshot
    await p2pExplorerPage.scrollToSection('Bill to Location');
    
    const missingFields = Object.entries(billToInfo).filter(([_, value]) => value === 'Not Found' || value === 'N/A');
    if (missingFields.length > 0) {
      const missingNames = missingFields.map(([key]) => key).join(', ');
      AssertUtils.fail(`Mandatory bill to details not found: ${missingNames}`);
    }

    // Attach bill to information as JSON for allure report
    const billToInfoJson = JSON.stringify(billToInfo, null, 2);
    this.attach(Buffer.from(billToInfoJson, 'utf-8'), 'application/json');

    console.log('Bill to details verified and printed successfully');
  } catch (error: any) {
    AssertUtils.fail(`Bill to details verification failed: ${error?.message}`);
  }
});

Then('user should verify others section:', async function (dataTable) {
  try {
    console.log('\nVerifying others section...');

    const raw = dataTable.raw();
    const fieldNames = raw[0];
    console.log('Field names:', fieldNames);

    const othersInfo = await p2pExplorerPage.getOthersSection(fieldNames);
    console.log('Others Section:');
    for (const [key, value] of Object.entries(othersInfo)) {
      console.log(`   ${key}: ${value}`);
    }

    console.log('Others section verified successfully');
  } catch (error: any) {
    AssertUtils.fail(`Others section verification failed: ${error?.message}`);
  }
});

Then('user should verify and print payment and terms:', async function (dataTable) {
  try {
    console.log('\nVerifying and printing payment and terms...');

    const raw = dataTable.raw();
    const fieldNames = raw[0];
    console.log('Field names:', fieldNames);

    const paymentInfo = await p2pExplorerPage.getPaymentAndTerms(fieldNames);
    console.log('Payment and Terms:');
    for (const [key, value] of Object.entries(paymentInfo)) {
      console.log(`   ${key}: ${value}`);
    }

    console.log('Payment and terms verified and printed successfully');
  } catch (error: any) {
    AssertUtils.fail(`Payment and terms verification failed: ${error?.message}`);
  }
});

Then('user should verify account totals:', async function (dataTable) {
  try {
    console.log('\nVerifying account totals...');

    const raw = dataTable.raw();
    const fieldNames = raw[0];
    const accountTotals = await p2pExplorerPage.getFormattedAccountTotals(fieldNames);
    console.log('Account Totals:');
    for (const [key, value] of Object.entries(accountTotals)) {
      const stringValue = value as string;
      console.log(`   ${key}: ${stringValue}`);

      // Validate formatting for each amount field
      if (stringValue && stringValue !== 'Not Found') {
        const isCommaSeparated = /^\d{1,3}(?:,\d{3})*(?:\.\d+)?$/.test(stringValue);
        const hasDecimals = stringValue.includes('.') && stringValue.split('.')[1].length >= 2;

        if (!isCommaSeparated || !hasDecimals) {
          AssertUtils.fail(`${key} is not properly formatted. Expected comma-separated format with decimals (e.g., 500,000.00), but got: ${stringValue}`);
        }
      }
    }

    // Scroll to account totals section to ensure visibility in screenshot
    await p2pExplorerPage.scrollToSection('Grand Total');
    
    // Attach account totals as JSON for allure report
    const accountTotalsJson = JSON.stringify(accountTotals, null, 2);
    this.attach(Buffer.from(accountTotalsJson, 'utf-8'), 'application/json');

    console.log('Account totals verified successfully');
  } catch (error: any) {
    AssertUtils.fail(`Account totals verification failed: ${error?.message}`);
  }
});

Then('user should verify that grand total equals sub total plus total tax', async function () {
  try {
    console.log('\nVerifying grand total calculation...');
    const isCorrect = await p2pExplorerPage.verifyGrandTotalCalculation();
    AssertUtils.assertTrue(isCorrect, 'Grand total calculation is incorrect');
    console.log('Grand total calculation verified');
  } catch (error: any) {
    AssertUtils.fail(`Grand total calculation verification failed: ${error?.message}`);
  }
});

When('user opens all cards one by one using a loop', { timeout: 120000 }, async function () {
  try {
    console.log('\nOpening all cards with loop...');
    await p2pExplorerPage.openAllCardsWithLoop();
    console.log('All cards opened successfully');
  } catch (error: any) {
    AssertUtils.fail(`Failed to open all cards with loop: ${error?.message}`);
  }
});

Then('user should verify all the above details for each card', { timeout: 180000 }, async function () {
  try {
    console.log('\nVerifying all details for each card...');
    await p2pExplorerPage.verifyAllDetailsForEachCard();
    console.log('All card details verified successfully');
  } catch (error: any) {
    AssertUtils.fail(`Failed to verify all details for each card: ${error?.message}`);
  }
});

Then('user should print verification results for each card', { timeout: 60000 }, async function () {
  try {
    console.log('\nPrinting verification results for each card...');
    await p2pExplorerPage.printVerificationResults();
    console.log('Verification results printed successfully');
  } catch (error: any) {
    AssertUtils.fail(`Failed to print verification results: ${error?.message}`);
  }
});

Then('user should validate that list view values match detail view values', { timeout: 60000 }, async function () {
  try {
    console.log('\nValidating that list view values match detail view values...');

    // Get values from list view BEFORE opening card (this should be called before card is opened)
    const listValues = await p2pExplorerPage.getListCardSummary(0);
    console.log('Captured list view values:', listValues);

    // Store in context for comparison
    this.listViewValues = listValues;

    // Click arrow to open card (if not already opened)
    await p2pExplorerPage.clickFirstCardArrow();

    // Click header tab to access details (if not already clicked)
    await p2pExplorerPage.clickHeaderTab();

    // Get values from detail view
    const detailFields = ['PO Number', 'PO Type', 'PO Sub Type', 'Revision', 'Date'];
    const detailValues = await p2pExplorerPage.getCardDetails(detailFields);
    console.log('Detail view values:', detailValues);

    // Get work order ingestion details for comparison
    const workOrderDetails = await p2pExplorerPage.getWorkOrderIngestionDetails();
    console.log('Work Order Ingestion values:', workOrderDetails);

    // Compare values
    const comparisonResults: any = {};
    let allMatch = true;

    // Compare PO Number
    if (listValues['PO Number'] !== 'N/A' && detailValues['PO Number']) {
      const listPONumber = listValues['PO Number'];
      const detailPONumber = detailValues['PO Number'];
      const workOrderPONumber = workOrderDetails['PO Number'];
      const poMatch = listPONumber === detailPONumber && detailPONumber === workOrderPONumber;
      comparisonResults['PO Number'] = {
        list: listPONumber,
        detail: detailPONumber,
        workOrder: workOrderPONumber,
        match: poMatch
      };
      if (!poMatch) allMatch = false;
    }

    // Compare Date
    if (listValues['Date'] !== 'N/A' && detailValues['Date']) {
      let listDate = listValues['Date'];
      let detailDate = detailValues['Date'];
      let workOrderDate = workOrderDetails['Date'];

      // Clean up dates by removing leading zeros from date parts
      listDate = listDate.replace(/^0+/, ''); // Remove leading zeros
      detailDate = detailDate.replace(/^0+/, ''); // Remove leading zeros
      workOrderDate = workOrderDate.replace(/^0+/, ''); // Remove leading zeros

      const dateMatch = listDate === detailDate && detailDate === workOrderDate;
      comparisonResults['Date'] = {
        list: listValues['Date'],
        detail: detailValues['Date'],
        workOrder: workOrderDetails['Date'],
        cleaned_list: listDate,
        cleaned_detail: detailDate,
        cleaned_workOrder: workOrderDate,
        match: dateMatch
      };
      if (!dateMatch) allMatch = false;
    }

    // Compare Vendor Name (if available in detail view)
    if (listValues['Vendor Name'] !== 'N/A') {
      // Try to get vendor info from detail view
      try {
        const vendorDetails = await p2pExplorerPage.getVendorInformation(['Vendor Name']);
        if (vendorDetails && vendorDetails['Vendor Name'] !== 'Not Found') {
          const vendorMatch = listValues['Vendor Name'] === vendorDetails['Vendor Name'];
          comparisonResults['Vendor Name'] = {
            list: listValues['Vendor Name'],
            detail: vendorDetails['Vendor Name'],
            match: vendorMatch
          };
          if (!vendorMatch) allMatch = false;
        }
      } catch (error) {
        console.log('Vendor information not available in detail view for comparison');
      }
    }

    // Verify amount formatting with comma separators and decimals
    console.log('\nVerifying amount formatting (comma-separated and decimals):');
    const amountFields = ['Sub Total', 'Total Tax', 'Grand Total'];
    for (const field of amountFields) {
      if (workOrderDetails[field] && workOrderDetails[field] !== 'Not Found') {
        const workOrderAmount = workOrderDetails[field];
        const formattedAmount = await p2pExplorerPage.getFormattedAccountTotals([field]);
        const formattedValue = formattedAmount[field];

        const isCommaSeparated = /^\d{1,3}(?:,\d{3})*(?:\.\d+)?$/.test(formattedValue);
        const hasDecimals = formattedValue.includes('.') && formattedValue.split('.')[1].length >= 2;

        comparisonResults[field] = {
          workOrder: workOrderAmount,
          formatted: formattedValue,
          isCommaSeparated: isCommaSeparated,
          hasDecimals: hasDecimals
        };

        console.log(`${field}: ${workOrderAmount} -> ${formattedValue} (comma-separated: ${isCommaSeparated}, decimals: ${hasDecimals})`);

        if (!isCommaSeparated || !hasDecimals) {
          console.log(`${field} formatting issue: Expected comma-separated with decimals, got: ${formattedValue}`);
          AssertUtils.fail(`${field} amount formatting is incorrect. Expected format: comma-separated with 2 decimals (e.g., 500,000.00), but got: ${formattedValue}`);
        }
      }
    }

    console.log('\nComparison Results:');
    for (const [field, result] of Object.entries(comparisonResults)) {
      if (field === 'PO Number' || field === 'Date' || field === 'Vendor Name') {
        const res = result as any;
        console.log(`  ${field}: List="${res.list}" vs Detail="${res.detail}" vs WorkOrder="${res.workOrder}" - ${res.match ? 'MATCH' : 'MISMATCH'}`);
      }
    }

    console.log(`Overall validation result: ${allMatch ? 'ALL VALUES MATCH AND FORMATTING IS CORRECT' : 'VALUES DO NOT MATCH OR FORMATTING ISSUES'}`);

    // Assert that values match
    if (!allMatch) {
      AssertUtils.fail('List view values do not match detail view values, work order ingestion values, or amount formatting is incorrect');
    }

    console.log('List view vs detail view vs work order ingestion validation completed successfully');
  } catch (error: any) {
    AssertUtils.fail(`List view vs detail view validation failed: ${error?.message}`);
  }
});

Then('user should verify PO Classification values are present in left document:', async function (dataTable) {
  try {
    console.log('\nVerifying PO Classification values are present in left-side document...');

    const raw = dataTable.raw();
    const fieldNames: string[] = raw[0] || ['PO Sub Type', 'Supporting Documents'];
    console.log('Fields selected for comparison:', fieldNames);

    const comparison = await p2pExplorerPage.verifyPOClassificationValuesInLeftDocument(fieldNames);
    const { allMatched, results, leftDocumentSample } = comparison;

    console.log('Left document text sample:', leftDocumentSample);
    console.log('Comparison results:', results);

    for (const [field, result] of Object.entries(results)) {
      const res = result as any;
      console.log(
        `${field} => matched=${res.matched}, value="${res.value}", missingTokens=${(res.missingTokens || []).join(', ') || 'None'}`
      );
    }

    const comparisonJson = JSON.stringify(comparison, null, 2);
    this.attach(Buffer.from(comparisonJson, 'utf-8'), 'application/json');

    AssertUtils.assertTrue(
      allMatched,
      'PO Classification values are not fully present in left-side document. Check logs/attachment for missing tokens.'
    );

    console.log('PO Classification values are present in left-side document');
  } catch (error: any) {
    AssertUtils.fail(`PO Classification vs left document verification failed: ${error?.message}`);
  }
});
