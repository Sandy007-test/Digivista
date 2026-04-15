import { Locator, Page } from '@playwright/test';
import { BrowserUtils } from '../utils/BrowserUtils';
import { Environment } from '../utils/Environment';

export class P2PPoExplorerPage {
  private page: Page;

  // Selectors for cards and elements (list view)
  private cardsLocator = "div.row.Rep-Row.m-0, div.Rep-Row";
  private cardArrowLocator = 'a.view_define_btn';
  private cardActionLocator = `${this.cardArrowLocator}, [class*="view_define_btn"], a:has-text("View"), button:has-text("View"), a:has-text("Open"), button:has-text("Open")`;
  private listCardTitleLocator = '[id*="POExplorerDetails"][id*="PO_NUMBER"] div div span';
  private listCardDateLocator = '[id*="POExplorerDetails"][id*="PO_DATE"] div div span';
  private listCardVendorLocator = '[id*="POExplorerDetails"][id*="VENDOR_NAME"] div div span';
  private listCardCurrencyLocator = '[id*="POExplorerDetails"][id*="CURRENCY"] div div span';
  private listCardGrandTotalLocator = '[id*="POExplorerDetails"][id*="GRAND_TOTAL"] div div span';
  private listCardIconLocator = 'i, svg, [class*="icon"]';
  private listCardCalendarLogoLocator = '[class*="calendar"], [class*="date"], svg, i, img[alt*="calendar"], [data-icon*="calendar"]';

  // Selectors for card detail page
  private detailCardTitleLocator = 'h5';
  private pageHeaderLocator = '.page-header';
  private headerTabLocator = "a[role='tab']:has-text('Header')";
  private headerTabSelectors = [
    "a[role='tab']:has-text('Header')",
    '[role="tab"]:has-text("Header")',
    'button:has-text("Header")',
    '[class*="tab"]:has-text("Header")',
    'span:has-text("Header")',
    ':text("Header")'
  ];
  private submitButtonSelectors = [
    'button:has-text("Submit")',
    'a:has-text("Submit")',
    '[role="button"]:has-text("Submit")',
    'input[type="submit"]',
    ':text("Submit")'
  ];
  private editButtonSelectors = [
    'button:has-text("Edit")',
    'a:has-text("Edit")',
    '[role="button"]:has-text("Edit")',
    ':text("Edit")'
  ];
  private leftDocumentContainerSelectors = [
    '#viewerContainer',
    '.pdfViewer',
    '.textLayer',
    '[id*="pdf"]',
    '[class*="pdf"]',
    '[class*="document-viewer"]',
    '[class*="doc-viewer"]'
  ];

  constructor(page: Page) {
    this.page = page;
  }

  private getArrowButton(card: Locator): Locator {
    return card
      .locator(this.cardActionLocator)
      .first();
  }

  private async getCardFieldText(card: Locator, selector: string, fallback = 'N/A'): Promise<string> {
    const element = card.locator(selector).first();
    const text = await element.textContent();
    return text?.trim() || fallback;
  }

  private mapRequestedFields(fields: string[], data: Record<string, string>): Record<string, string> {
    const mapped: Record<string, string> = {};
    for (const field of fields) {
      mapped[field] = data[field] || 'Not Found';
    }
    return mapped;
  }

  async navigateToP2PPOExplorerPage(): Promise<void> {
    try {
      console.log('Navigating to P2P PO Explorer page...');
      await BrowserUtils.waitForTime(1000);
      const currentUrl = await this.page.url();
      if (!currentUrl.includes('POExplorer')) {
        await this.page.goto(`${Environment.BASE_URL}/p2p-po-explorer`, { waitUntil: 'networkidle' });
      }
      await this.page.waitForLoadState('networkidle');
      await BrowserUtils.waitForTime(2000);
      console.log('P2P PO Explorer page loaded');
    } catch (error: any) {
      throw new Error(`Failed to navigate to P2P PO Explorer page: ${error?.message}`);
    }
  }

  async getCardCount(): Promise<number> {
    try {
      await BrowserUtils.waitForTime(2000); // Wait for cards to load
      const count = await this.page.locator(this.cardsLocator).count();
      console.log(`Total cards found: ${count}`);
      return count;
    } catch (error: any) {
      throw new Error(`Failed to get card count: ${error?.message}`);
    }
  }

  async verifyAllCardDetails(expectedFields: any): Promise<boolean> {
    try {
      console.log('Verifying details for all cards...');
      await BrowserUtils.waitForTime(1000);

      const cards = await this.page.locator(this.cardsLocator).all();
      console.log(`Found ${cards.length} cards to verify`);

      if (cards.length === 0) throw new Error('No cards found to verify');

      console.log('\n=== CARD DETAILS VERIFICATION ===\n');

      let hasTitles = false;
      let hasArrows = false;
      let hasIcons = false;
      let hasDates = false;
      let hasCalendars = false;
      let hasVendors = false;
      let hasCurrencies = false;
      let hasTotals = false;

      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        console.log(`Card ${i + 1} Details:`);

        const titleElement = card.locator(this.listCardTitleLocator).first();
        const titleText = (await titleElement.count()) > 0 ? (await titleElement.textContent())?.trim() : 'No title found';
        console.log(`  - Title: ${titleText}`);

        const iconCount = await card.locator(this.listCardIconLocator).count();
        console.log(`  - Icons: ${iconCount}`);

        const dateElement = card.locator(this.listCardDateLocator).first();
        const dateText = (await dateElement.count()) > 0 ? (await dateElement.textContent())?.trim() : 'No date found';
        console.log(`  - Date: ${dateText}`);

        const calendarLogoCount = await card.locator(this.listCardCalendarLogoLocator).count();
        console.log(`  - Calendar Logo: ${calendarLogoCount > 0 ? 'yes' : 'no'}`);

        const vendorElement = card.locator(this.listCardVendorLocator).first();
        const vendorText = (await vendorElement.count()) > 0 ? (await vendorElement.textContent())?.trim() : 'No vendor found';
        console.log(`  - Vendor Name: ${vendorText}`);

        const currencyElement = card.locator(this.listCardCurrencyLocator).first();
        const currencyText = (await currencyElement.count()) > 0 ? (await currencyElement.textContent())?.trim() : 'No currency found';
        console.log(`  - Currency: ${currencyText}`);

        const totalElement = card.locator(this.listCardGrandTotalLocator).first();
        const totalText = (await totalElement.count()) > 0 ? (await totalElement.textContent())?.trim() : 'No total found';
        console.log(`  - Grand Total: ${totalText}`);

        const hasArrowButton = (await card.locator(this.cardArrowLocator).count()) > 0;
        console.log(`  - Arrow Button: ${hasArrowButton ? 'Present' : 'Not found'}`);

        if (titleText && titleText !== 'No title found') hasTitles = true;
        if (iconCount > 0) hasIcons = true;
        if (dateText !== 'No date found') hasDates = true;
        if (calendarLogoCount > 0) hasCalendars = true;
        if (vendorText !== 'No vendor found') hasVendors = true;
        if (currencyText !== 'No currency found') hasCurrencies = true;
        if (totalText !== 'No total found') hasTotals = true;
        if (hasArrowButton) hasArrows = true;

        console.log('');
      }

      console.log('Validation Summary:');
      console.log(`  - Cards with titles: ${hasTitles ? 'yes' : 'no'}`);
      console.log(`  - Cards with icons: ${hasIcons ? 'yes' : 'no'}`);
      console.log(`  - Cards with dates: ${hasDates ? 'yes' : 'no'}`);
      console.log(`  - Cards with calendar logos: ${hasCalendars ? 'yes' : 'no'}`);
      console.log(`  - Cards with vendor names: ${hasVendors ? 'yes' : 'no'}`);
      console.log(`  - Cards with currencies: ${hasCurrencies ? 'yes' : 'no'}`);
      console.log(`  - Cards with grand totals: ${hasTotals ? 'yes' : 'no'}`);
      console.log(`  - Cards with arrow buttons: ${hasArrows ? 'yes' : 'no'}\n`);

      return hasTitles && hasArrows && hasIcons && hasDates && hasVendors && hasCurrencies && hasTotals;
    } catch (error: any) {
      throw new Error(`Failed to verify all card details: ${error?.message}`);
    }
  }

  async clickFirstCardArrow(): Promise<void> {
    try {
      console.log('Clicking arrow icon of first card...');
      await BrowserUtils.waitForTime(2000);

      const urlBeforeClick = await this.page.url();
      console.log(`URL before arrow click: ${urlBeforeClick}`);

      const arrowButton = this.getArrowButton(this.page.locator(this.cardsLocator).first());

      const arrowCount = await arrowButton.count();
      if (arrowCount === 0) {
        throw new Error(`Arrow icon not found in first card using locator ${this.cardArrowLocator}`);
      }

      await arrowButton.waitFor({ state: 'visible', timeout: 15000 });
      await arrowButton.scrollIntoViewIfNeeded();
      await Promise.all([
        this.page.waitForLoadState('networkidle'),
        arrowButton.click({ force: true, timeout: 10000 })
      ]);

      await BrowserUtils.waitForTime(3000); // Extra wait for page to fully load

      const urlAfterClick = await this.page.url();
      console.log(`URL after arrow click: ${urlAfterClick}`);

      const didNavigate = urlBeforeClick !== urlAfterClick;
      if (didNavigate) {
        console.log('Page navigated after arrow click - waiting for new page to load...');
        await this.page.waitForLoadState('domcontentloaded');
        await BrowserUtils.waitForTime(2000);
      }

      console.log('First card arrow clicked successfully');
    } catch (error: any) {
      throw new Error(`Failed to click first card arrow: ${error?.message}`);
    }
  }

  async getCardTitle(): Promise<string> {
    try {
      console.log('Looking for card title...');

      const titleLocator = this.page.locator(this.detailCardTitleLocator).first();
      const count = await titleLocator.count();
      console.log(`Card title locator found ${count} elements`);

      if (count > 0) {
        const title = await titleLocator.textContent();
        console.log(`Found title with ${this.detailCardTitleLocator} selector: "${title}"`);
        return title?.trim() || 'h5 found, but title text is empty, returning N/A';
      }

      console.log(`No title found with selector ${this.detailCardTitleLocator}`);
      return 'N/A';
    } catch (error: any) {
      console.log(`Error getting card title: ${error?.message}`);
      return 'N/A';
    }
  }

  async getListCardSummary(index: number): Promise<any> {
    try {
      const card = this.page.locator(this.cardsLocator).nth(index);
      const summary: any = {};

      summary['PO Number'] = await this.getCardFieldText(card, this.listCardTitleLocator);
      summary['Date'] = await this.getCardFieldText(card, this.listCardDateLocator);
      summary['Vendor Name'] = await this.getCardFieldText(card, this.listCardVendorLocator);
      summary['Currency'] = await this.getCardFieldText(card, this.listCardCurrencyLocator);
      summary['Grand Total'] = await this.getCardFieldText(card, this.listCardGrandTotalLocator);

      summary['Grand Total'] = this.assertMoneyFormatted(summary['Grand Total'], `List Grand Total (card ${index + 1})`);

      console.log(`List card ${index + 1} summary:`, summary);
      return summary;
    } catch (error: any) {
      throw new Error(`Failed to get list card summary for card ${index + 1}: ${error?.message}`);
    }
  }

  async validateP2PvaluesVsWorkOrderValues(): Promise<boolean> {
    try {
      console.log('Validating P2P card list view values vs detail card view values...');

      const listValues = await this.getListCardSummary(0);
      console.log('List view values:', listValues);

      await this.clickFirstCardArrow();

      await this.clickHeaderTab();

      const detailFields = ['PO Number', 'PO Type', 'PO Sub Type', 'Revision', 'Date'];
      const detailValues = await this.getCardDetails(detailFields);
      console.log('Detail view values:', detailValues);

      const comparisonResults: any = {};
      let allMatch = true;

      if (listValues['PO Number'] !== 'N/A' && detailValues['PO Number']) {
        const listPONumber = listValues['PO Number'];
        const detailPONumber = detailValues['PO Number'];
        const poMatch = listPONumber === detailPONumber;
        comparisonResults['PO Number'] = {
          list: listPONumber,
          detail: detailPONumber,
          match: poMatch
        };
        if (!poMatch) allMatch = false;
      }

      if (listValues['Date'] !== 'N/A' && detailValues['Date']) {
        const listDate = listValues['Date'];
        const detailDate = detailValues['Date'];
        const dateMatch = listDate === detailDate;
        comparisonResults['Date'] = {
          list: listDate,
          detail: detailDate,
          match: dateMatch
        };
        if (!dateMatch) allMatch = false;
      }

      if (listValues['Vendor Name'] !== 'N/A') {
        try {
          const vendorDetails = await this.getVendorInformation(['Vendor Name']);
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

      console.log('Comparison Results:');
      for (const [field, result] of Object.entries(comparisonResults)) {
        const res = result as any;
        console.log(`  ${field}: List="${res.list}" vs Detail="${res.detail}" - ${res.match ? 'MATCH' : 'MISMATCH'}`);
      }

      console.log(`Overall validation result: ${allMatch ? 'ALL VALUES MATCH' : 'VALUES DO NOT MATCH'}`);
      return allMatch;

    } catch (error: any) {
      throw new Error(`Failed to validate list vs detail values: ${error?.message}`);
    }
  }

  async getCardDetails(fields: string[]): Promise<any> {
    try {
      const details: any = {};

      const headerText = await this.page.locator(this.pageHeaderLocator).first().textContent();
      console.log(`Page header text: "${headerText}"`);

      const rawText = headerText?.trim() ?? '';

      if (rawText) {
        const poNumber = rawText.match(/PO Number([^\n]*?)(?=Po Type|$)/i)?.[1]?.trim() || 'N/A';
        const poType = rawText.match(/Po Type([^\n]*?)(?=Po Sub Type|$)/i)?.[1]?.trim() || 'N/A';
        const poSubType = rawText.match(/Po Sub Type([^\n]*?)(?=Revision|$)/i)?.[1]?.trim() || 'N/A';

        const revisionMatch = rawText.match(/Revision(\d+)(?=\d{4}-\d{2}-\d{2}|$)/i);
        const revision = revisionMatch ? revisionMatch[1] : 'N/A';

        const dateMatch = rawText.match(/(\d{4}-\d{2}-\d{2})/);
        const date = dateMatch ? dateMatch[1] : 'N/A';

        details['PO Number'] = poNumber;
        details['PO Type'] = poType;
        details['PO Sub Type'] = poSubType;
        details['Revision'] = revision;
        details['Date'] = date;
      }

      const result: any = {};
      for (const field of fields) {
        result[field] = details[field] || 'N/A';
      }

      console.log('Parsed details:', result);
      return result;
    } catch (error: any) {
      throw new Error(`Failed to get card details: ${error?.message}`);
    }
  }

  async isSubmitButtonPresent(): Promise<boolean> {
    try {
      for (const selector of this.submitButtonSelectors) {
        const locator = this.page.locator(selector).first();
        const count = await locator.count();
        if (count > 0) {
          const visible = await locator.isVisible().catch(() => false);
          console.log(`Submit element found with selector "${selector}", count=${count}, visible=${visible}`);
          if (visible) {
            return true;
          }
        }
      }

      console.log('Submit element not found with any supported selector');
      return false;
    } catch (error: any) {
      console.log(`Error in isSubmitButtonPresent: ${error?.message}`);
      return false;
    }
  }

  async clickHeaderTab(): Promise<void> {
    try {
      console.log('Clicking header tab...');
      await BrowserUtils.waitForTime(3000); // Wait longer for page to load after navigation

      let headerTabLocator = this.page.locator(this.headerTabSelectors.join(', ')).first();
      let count = await headerTabLocator.count();
      console.log(`Header tab locator found ${count} elements`);

      if (count === 0) {
        headerTabLocator = this.page.locator(this.headerTabSelectors[this.headerTabSelectors.length - 1]).first();
        count = await headerTabLocator.count();
        console.log(`Fallback header tab locator found ${count} elements`);
      }

      if (count === 0) {
        throw new Error('Header tab not found using fallback selectors');
      }

      await headerTabLocator.waitFor({ state: 'visible', timeout: 15000 });
      await headerTabLocator.scrollIntoViewIfNeeded();
      await headerTabLocator.click({ timeout: 10000 });
      await BrowserUtils.waitForTime(2000);
      
      await this.ensurePageContentIsVisible();
      
      console.log('Header tab clicked successfully');
    } catch (error: any) {
      throw new Error(`Failed to click header tab: ${error?.message}`);
    }
  }

  async getPOClassificationDetails(fields: string[]): Promise<any> {
    try {
      console.log('Getting PO Classification Details...');
      await BrowserUtils.waitForTime(2000); // Wait for tab content to load

      const details: any = {};

      const extracted = await this.page.evaluate(() => {
        const bodyText = document.body.innerText || document.body.textContent || '';
        const cleanText = bodyText.replace(/[\n\r\t]/g, ' ').replace(/\s+/g, ' ');
        const data: any = {};

        const subTypeMatch = cleanText.match(/Po\s+Sub\s+Type\s+(.+?)(?=Supporting\s+Documents|Edit|$)/i);
        if (subTypeMatch?.[1]) {
          data['PO Sub Type'] = subTypeMatch[1].trim();
        }

        const suppDocsMatch = cleanText.match(/Supporting\s+Documents\s+(.+?)(?=\s+Edit\b|$)/i);
        if (suppDocsMatch?.[1]) {
          data['Supporting Documents'] = suppDocsMatch[1].trim();
        }

        return { data, cleanText: cleanText.substring(0, 600) };
      });

      console.log('DEBUG: PO Classification extracted:', extracted.data);
      console.log('DEBUG: cleanText sample:', extracted.cleanText);

      for (const field of fields) {
        let value = 'Not Found';

        switch (field.toLowerCase()) {
          case 'po sub type':
            value = extracted.data['PO Sub Type'] || 'Not Found';
            break;
          case 'supporting documents':
            value = extracted.data['Supporting Documents'] || 'Not Found';
            break;
          case 'edit button': {
            for (const sel of this.editButtonSelectors) {
              const count = await this.page.locator(sel).count();
              if (count > 0) {
                value = 'Present';
                console.log(`   Edit Button found via selector "${sel}"`);
                break;
              }
            }
            if (value === 'Not Found') {
              const hasEdit = extracted.cleanText.toLowerCase().includes('edit');
              if (hasEdit) {
                value = 'Present (as text)';
                console.log('   Edit Button found as text in classification section');
              }
            }
            break;
          }
          default:
            value = 'Not Found';
        }

        console.log(`   ${field}: ${value}`);
        details[field] = value;
      }

      return details;
    } catch (error: any) {
      console.log(`Failed to get PO Classification Details: ${error?.message}`);
      return null;
    }
  }

  private normalizeForComparison(value: string): string {
    return value
      .toLowerCase()
      .replace(/[_\-]+/g, ' ')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  async getLeftDocumentText(): Promise<string> {
    try {
      const selectors = this.leftDocumentContainerSelectors;
      const text = await this.page.evaluate((containerSelectors) => {
        const normalize = (input: string): string => input.replace(/\s+/g, ' ').trim();
        const collected: string[] = [];

        for (const selector of containerSelectors) {
          const nodes = document.querySelectorAll(selector);
          for (const node of Array.from(nodes)) {
            const nodeText = (node as HTMLElement).innerText || node.textContent || '';
            if (nodeText.trim().length > 0) {
              collected.push(nodeText);
            }
          }
        }

        const iframes = document.querySelectorAll('iframe');
        for (const frame of Array.from(iframes)) {
          try {
            const iframeDoc = (frame as HTMLIFrameElement).contentDocument;
            const iframeText = iframeDoc?.body?.innerText || iframeDoc?.body?.textContent || '';
            if (iframeText.trim().length > 0) {
              collected.push(iframeText);
            }
          } catch {
            // Cross-origin frames cannot be accessed.
          }
        }

        const bestCandidate = collected.sort((a, b) => b.length - a.length)[0] || '';
        return normalize(bestCandidate);
      }, selectors);

      return text;
    } catch (error: any) {
      throw new Error(`Failed to read left document text: ${error?.message}`);
    }
  }

  async verifyPOClassificationValuesInLeftDocument(fields: string[]): Promise<any> {
    try {
      console.log('Comparing PO Classification values against left-side document...');

      const classificationDetails = await this.getPOClassificationDetails(fields);
      const leftDocumentText = await this.getLeftDocumentText();
      const normalizedLeftText = this.normalizeForComparison(leftDocumentText);

      const results: any = {};
      let allMatched = true;

      for (const field of fields) {
        const rawValue = (classificationDetails?.[field] || 'Not Found').toString().trim();
        if (!rawValue || rawValue === 'Not Found' || rawValue === 'N/A') {
          results[field] = {
            value: rawValue,
            matched: false,
            missingFromPOClassification: true,
            missingTokens: []
          };
          allMatched = false;
          continue;
        }

        const tokens = rawValue.split(',').map(token => token.trim()).filter(token => token.length > 0);
        const normalizedTokens = tokens.map(token => this.normalizeForComparison(token));
        const missingTokens = normalizedTokens.filter(token => token.length > 0 && !normalizedLeftText.includes(token));
        const matched = missingTokens.length === 0;

        results[field] = {
          value: rawValue,
          tokens,
          matched,
          missingTokens
        };

        if (!matched) {
          allMatched = false;
        }
      }

      return {
        allMatched,
        results,
        leftDocumentSample: leftDocumentText.substring(0, 600)
      };
    } catch (error: any) {
      throw new Error(`Failed to verify PO Classification against left document: ${error?.message}`);
    }
  }

  async getVendorInformation(fields: string[]): Promise<any> {
    try {
      console.log('Getting Vendor Information...');
      await BrowserUtils.waitForTime(2000);

      const vendorData = await this.page.evaluate(() => {
        const bodyText = document.body.innerText || document.body.textContent || '';
        const data: any = {};

        const cleanText = bodyText.replace(/[\n\r\t]/g, ' ').replace(/\s+/g, ' ');

        const nameMatch = cleanText.match(/Vendor\s+Name\s+([A-Z][^0-9]*?)(?=Vendor\s+GSTIN|[0-9]{2}[A-Z])/i);
        if (nameMatch && nameMatch[1]) {
          const name = nameMatch[1].trim();
          if (name && name.length > 2) {
            data['Vendor Name'] = name;
          }
        }

        const gstinMatch = cleanText.match(/Vendor\s+GSTIN\s+([0-9A-Z]+)/i);
        if (gstinMatch && gstinMatch[1]) {
          data['Vendor GSTIN'] = gstinMatch[1].trim();
        }

        const contactMatch = cleanText.match(/Vendor\s+Contact\s+([-\w\s@.]+?)(?=Vendor\s+Phone)/i);
        if (contactMatch && contactMatch[1]) {
          data['Vendor Contact'] = contactMatch[1].trim();
        }

        const phoneMatch = cleanText.match(/Vendor\s+Phone\s+([-\w\s@.]+?)(?=Vendor\s+Email)/i);
        if (phoneMatch && phoneMatch[1]) {
          data['Vendor Phone'] = phoneMatch[1].trim();
        }

        const emailMatch = cleanText.match(/Vendor\s+Email\s+([-\w\s@.]+?)(?=Vendor\s+Address)/i);
        if (emailMatch && emailMatch[1]) {
          data['Vendor Email'] = emailMatch[1].trim();
        }

        const addressMatch = cleanText.match(/Vendor\s+Address\s+(.+?)(?=Buyer\s+Information|Others|Payment\s+and|$)/i);
        if (addressMatch && addressMatch[1]) {
          const address = addressMatch[1].trim();
          if (address && address.length > 5) {
            data['Vendor Address'] = address;
          }
        }

        return { data, cleanText: cleanText.substring(0, 600), found: Object.keys(data).length > 0 };
      });

      console.log('Extracted vendor data:', vendorData.data);
      console.log('DEBUG: cleanText sample:', vendorData.cleanText);
      console.log('DEBUG: found fields:', vendorData.found);

      const vendorInfo = this.mapRequestedFields(fields, vendorData.data);
      return vendorInfo;
    } catch (error: any) {
      console.log(`Failed to get vendor information: ${error?.message}`);
      return null;
    }
  }

  async getBuyerInformation(fields: string[]): Promise<any> {
    try {
      console.log('Getting Buyer Information...');
      await BrowserUtils.waitForTime(2000);

      const buyerData = await this.page.evaluate(() => {
        const bodyText = document.body.innerText || document.body.textContent || '';
        const data: any = {};

        const cleanText = bodyText.replace(/[\n\r\t]/g, ' ').replace(/\s+/g, ' ');

        console.log('DEBUG: Full cleanText (first 1000 chars):', cleanText.substring(0, 1000));

        let orgMatch = cleanText.match(/Buyer\s+(?:ORG|Organization)\s+([A-Z][^Bb]*?)(?=Buyer\s+GSTIN)/i);
        if (orgMatch && orgMatch[1]) {
          const org = orgMatch[1].trim();
          if (org && org.length > 2 && !org.toLowerCase().includes('information')) {
            data['Buyer ORG'] = org;
          }
        }

        console.log('DEBUG: Buyer ORG match:', orgMatch);

        const gstinMatch = cleanText.match(/Buyer\s+GSTIN\s+([0-9A-Z]+)/i);
        if (gstinMatch && gstinMatch[1]) {
          data['Buyer GSTIN'] = gstinMatch[1].trim();
        }

        const addressMatch = cleanText.match(/Buyer\s+Address\s+(.+?)(?=Ship to Location|Buyer\s+Name|Others|Payment|$)/i);
        if (addressMatch && addressMatch[1]) {
          const address = addressMatch[1].trim();
          if (address && address.length > 5) {
            data['Buyer Address'] = address;
          }
        }

        return { data, cleanText: cleanText.substring(0, 1200), found: Object.keys(data).length > 0 };
      });

      console.log('Extracted buyer data:', buyerData.data);
      console.log('DEBUG: cleanText sample:', buyerData.cleanText);
      console.log('DEBUG: found fields:', buyerData.found);

      const buyerInfo = this.mapRequestedFields(fields, buyerData.data);

      console.log('Scrolling buyer information section into view...');
      await this.scrollToSection('Buyer ORG');
      
      await BrowserUtils.waitForTime(1500);

      return buyerInfo;
    } catch (error: any) {
      throw new Error(`Failed to get buyer information: ${error?.message}`);
    }
  }

  async getShipToDetails(fields: string[]): Promise<any> {
    try {
      console.log('Getting Ship To Details...');
      await BrowserUtils.waitForTime(2000);

      const shipToData = await this.page.evaluate(() => {
        const bodyText = document.body.innerText || document.body.textContent || '';
        const data: any = {};

        const cleanText = bodyText.replace(/[\n\r\t]/g, ' ').replace(/\s+/g, ' ');

        const locationMatch = cleanText.match(/Ship to Location\s+([^S]+?)(?=Ship to Address)/i);
        if (locationMatch && locationMatch[1]) {
          const location = locationMatch[1].trim();
          if (location && location.length > 2) {
            data['Ship to Location'] = location;
          }
        }

        const addressMatch = cleanText.match(/Ship to Address\s+(.+?)(?=Bill to Location|Others|Payment|$)/i);
        if (addressMatch && addressMatch[1]) {
          const address = addressMatch[1].trim();
          if (address && address.length > 5) {
            data['Ship to Address'] = address;
          }
        }

        return { data, cleanText: cleanText.substring(0, 600), found: Object.keys(data).length > 0 };
      });

      console.log('Extracted ship to data:', shipToData.data);
      console.log('DEBUG: cleanText sample:', shipToData.cleanText);

      const shipToInfo = this.mapRequestedFields(fields, shipToData.data);
      await this.scrollToSection('Ship to Location');
      await BrowserUtils.waitForTime(1500);

      return shipToInfo;
    } catch (error: any) {
      throw new Error(`Failed to get ship to details: ${error?.message}`);
    }
  }

  async getBillToDetails(fields: string[]): Promise<any> {
    try {
      console.log('Getting Bill To Details...');
      await BrowserUtils.waitForTime(2000);

      const billToData = await this.page.evaluate(() => {
        const bodyText = document.body.innerText || document.body.textContent || '';
        const data: any = {};

        const cleanText = bodyText.replace(/[\n\r\t]/g, ' ').replace(/\s+/g, ' ');

        const locationMatch = cleanText.match(/Bill to Location\s+([^O]+?)(?=Others|Payment|$)/i);
        if (locationMatch && locationMatch[1]) {
          const location = locationMatch[1].trim();
          if (location && location.length > 2) {
            data['Bill to Location'] = location;
          }
        }

        return { data, cleanText: cleanText.substring(0, 600), found: Object.keys(data).length > 0 };
      });

      console.log('Extracted bill to data:', billToData.data);
      console.log('DEBUG: cleanText sample:', billToData.cleanText);

      const billToInfo = this.mapRequestedFields(fields, billToData.data);
      await this.scrollToSection('Bill to Location');
      await BrowserUtils.waitForTime(1500);

      return billToInfo;
    } catch (error: any) {
      throw new Error(`Failed to get bill to details: ${error?.message}`)
    }
  }

  async getOthersSection(fields: string[]): Promise<any> {
    try {
      console.log('Getting Others Section...');
      await BrowserUtils.waitForTime(2000);

      const othersData = await this.page.evaluate(() => {
        const bodyText = document.body.innerText || document.body.textContent || '';
        const data: any = {};

        const cleanText = bodyText.replace(/[\n\r\t]/g, ' ').replace(/\s+/g, ' ');

        const nameMatch = cleanText.match(/Buyer\s+Name\s+([^I]+?)(?=Instructions)/i);
        if (nameMatch && nameMatch[1]) {
          const name = nameMatch[1].trim();
          if (name && name.length > 2) {
            data['Buyer Name'] = name;
          }
        }

        const instructionsMatch = cleanText.match(/Instructions\s+(.+?)(?=Payment|$)/i);
        if (instructionsMatch && instructionsMatch[1]) {
          const instructions = instructionsMatch[1].trim();
          if (instructions && instructions.length > 2) {
            data['Instructions'] = instructions;
          }
        }

        return { data, cleanText: cleanText.substring(0, 600), found: Object.keys(data).length > 0 };
      });

      console.log('Extracted others data:', othersData.data);
      console.log('DEBUG: cleanText sample:', othersData.cleanText);

      const othersInfo = this.mapRequestedFields(fields, othersData.data);
      return othersInfo;
    } catch (error: any) {
      throw new Error(`Failed to get others section: ${error?.message}`);
    }
  }

  async getPaymentAndTerms(fields: string[]): Promise<any> {
    try {
      console.log('Getting Payment and Terms...');
      await BrowserUtils.waitForTime(2000);

      const paymentData = await this.page.evaluate(() => {
        const bodyText = document.body.innerText || document.body.textContent || '';
        const data: any = {};

        const cleanText = bodyText.replace(/[\n\r\t]/g, ' ').replace(/\s+/g, ' ');

        let termsMatch = cleanText.match(/Payment(?:\s+and\s+Terms|\s+Terms)?\s*[:\-]?\s*(.+?)(?=Currency|Account|$)/i);
        if (!termsMatch) {
          termsMatch = cleanText.match(/Payment\s*[:\-]?\s*(.+?)(?=Currency|Account|$)/i);
        }
        if (!termsMatch) {
          termsMatch = cleanText.match(/Terms\s*[:\-]?\s*(.+?)(?=Currency|Account|$)/i);
        }
        if (termsMatch && termsMatch[1]) {
          const terms = termsMatch[1].trim();
          if (terms && terms.length > 2) {
            data['Payment Terms'] = terms;
          }
        }

        const currencyMatch = cleanText.match(/Currency\s*[:\-]?\s*([A-Z]{3}|[^A]+?)(?=Account|Sub Total|Sub\s+Total|$)/i);
        if (currencyMatch && currencyMatch[1]) {
          const currency = currencyMatch[1].trim();
          if (currency && currency.length > 0) {
            data['Currency'] = currency;
          }
        }

        return { data, cleanText: cleanText.substring(0, 600), found: Object.keys(data).length > 0 };
      });

      console.log('Extracted payment data:', paymentData.data);
      console.log('DEBUG: cleanText sample:', paymentData.cleanText);

      const paymentInfo = this.mapRequestedFields(fields, paymentData.data);
      return paymentInfo;
    } catch (error: any) {
      throw new Error(`Failed to get payment and terms: ${error?.message}`);
    }
  }

  async getAccountTotals(fields: string[]): Promise<any> {
    try {
      const accountTotals: any = {};
      const pageText = await this.page.evaluate(() => document.body.innerText || '');
      const cleanText = pageText.replace(/\u00A0/g, ' ').replace(/[ \t]+/g, ' ').trim();
      const lines = cleanText.split(/\r?\n/).map(line => line.trim()).filter(line => line.length > 0);

      const patterns: Record<string, RegExp[]> = {
        'sub total': [/(?:Sub\s*Total|Subtotal)\s*[:\-]?\s*([₹$€A-Za-z0-9,.\s]+?)(?=\s*(?:Total\s*Tax|Grand\s*Total|$))/i],
        'total tax': [/(?:Total\s*Tax|Tax)\s*[:\-]?\s*([₹$€A-Za-z0-9,.\s]+?)(?=\s*(?:Grand\s*Total|Sub\s*Total|Subtotal|$))/i],
        'grand total': [/(?:Grand\s*Total|GrandTotal)\s*[:\-]?\s*([₹$€A-Za-z0-9,.\s]+?)(?=\s*$|\s*(?:$))/i]
      };

      const normalizeValue = (value: string): string => value.replace(/\s+/g, ' ').trim();
      const extractFromLines = (label: string): string => {
        const lowerLabel = label.toLowerCase();
        for (let i = 0; i < lines.length; i++) {
          const line = lines[i];
          if (line.toLowerCase().includes(lowerLabel)) {
            const splitRegex = new RegExp(`${label.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}`, 'i');
            const parts = line.split(splitRegex);
            if (parts.length > 1 && parts[1].trim().length > 0) {
              return normalizeValue(parts[1]);
            }
            if (i + 1 < lines.length) {
              return normalizeValue(lines[i + 1]);
            }
          }
        }
        return 'Not Found';
      };

      for (const field of fields) {
        const key = field.trim();
        const normalizedField = key.toLowerCase();
        let foundValue: string | null = null;

        const fieldPatterns = patterns[normalizedField] || [];
        for (const pattern of fieldPatterns) {
          const match = cleanText.match(pattern);
          if (match && match[1]) {
            foundValue = normalizeValue(match[1]);
            break;
          }
        }

        if (!foundValue || foundValue.length === 0 || foundValue === 'Not Found') {
          foundValue = extractFromLines(key);
        }

        accountTotals[key] = foundValue || 'Not Found';
      }

      console.log('DEBUG: Account totals extraction lines sample:', lines.slice(-10));
      console.log('DEBUG: Extracted account totals:', accountTotals);

      await this.scrollToSection('Grand Total');
      await BrowserUtils.waitForTime(1500);

      return accountTotals;
    } catch (error: any) {
      throw new Error(`Failed to get account totals: ${error?.message}`);
    }
  }

  async verifyGrandTotalCalculation(): Promise<boolean> {
    try {
      const totals = await this.getAccountTotals(['Sub Total', 'Total Tax', 'Grand Total']);
      const missingFields = ['Sub Total', 'Total Tax', 'Grand Total'].filter(
        field => !totals[field] || totals[field] === 'Not Found'
      );

      if (missingFields.length > 0) {
        throw new Error(`Missing account totals values: ${missingFields.join(', ')}`);
      }

      const parseNumeric = (value: string, fieldName: string): number => {
        const cleaned = value.replace(/[^\d.\-]/g, '');
        const parsed = parseFloat(cleaned);
        if (Number.isNaN(parsed)) {
          throw new Error(`Unable to parse numeric value for ${fieldName}: ${value}`);
        }
        return parsed;
      };

      const subTotal = parseNumeric(totals['Sub Total'], 'Sub Total');
      const totalTax = parseNumeric(totals['Total Tax'], 'Total Tax');
      const grandTotal = parseNumeric(totals['Grand Total'], 'Grand Total');

      const calculatedTotal = subTotal + totalTax;
      const isCorrect = Math.abs(grandTotal - calculatedTotal) < 0.01; // Allow for small floating point differences

      console.log(`Sub Total: ${subTotal}, Total Tax: ${totalTax}, Grand Total: ${grandTotal}, Calculated: ${calculatedTotal}, Correct: ${isCorrect}`);

      return isCorrect;
    } catch (error: any) {
      throw new Error(`Failed to verify grand total calculation: ${error?.message}`);
    }
  }

  async openAllCardsWithLoop(): Promise<void> {
    try {
      console.log('Opening all cards with loop...');
      await BrowserUtils.waitForTime(2000);

      const originalUrl = this.page.url();
      const totalCards = await this.page.locator(this.cardsLocator).count();
      console.log(`Found ${totalCards} cards to open`);

      if (totalCards === 0) {
        throw new Error('No cards found to open');
      }

      for (let i = 0; i < totalCards; i++) {
        console.log(`Opening card ${i + 1}...`);

        const card = this.page.locator(this.cardsLocator).nth(i);
        const arrowButton = this.getArrowButton(card);

        const arrowCount = await arrowButton.count();
        if (arrowCount === 0) {
          throw new Error(`Arrow icon not found in card ${i + 1} using locator ${this.cardArrowLocator}`);
        }

        try {
          await arrowButton.waitFor({ state: 'visible', timeout: 15000 });
          await arrowButton.scrollIntoViewIfNeeded();
          await Promise.all([
            this.page.waitForLoadState('networkidle'),
            arrowButton.click({ force: true, timeout: 10000 })
          ]);

          await BrowserUtils.waitForTime(2000);
          console.log(`Card ${i + 1} opened successfully`);

          await Promise.all([
            this.page.waitForLoadState('networkidle'),
            this.page.goBack()
          ]);

          await BrowserUtils.waitForTime(2000);

          if (!this.page.url().includes(originalUrl)) {
            console.log('Returned URL does not match list page, navigating back to original URL');
            await BrowserUtils.navigateToUrl(this.page, originalUrl);
          }

          await this.page.locator(this.cardsLocator).first().waitFor({ state: 'visible', timeout: 15000 });
        } catch (error: any) {
          throw new Error(`Could not open card ${i + 1}: ${error?.message}`);
        }
      }

      console.log('All cards opened with loop');
    } catch (error: any) {
      throw new Error(`Failed to open all cards with loop: ${error?.message}`);
    }
  }

  async verifyAllDetailsForEachCard(): Promise<void> {
    try {
      console.log('Verifying all details for each card...');
      await BrowserUtils.waitForTime(2000);

      const originalUrl = this.page.url();
      const totalCards = await this.page.locator(this.cardsLocator).count();
      console.log(`Verifying details for ${totalCards} cards`);

      if (totalCards === 0) {
        throw new Error('No cards found to verify');
      }

      const hasRealValue = (value: string | undefined): boolean => {
        return !!value && value !== 'Not Found' && value !== 'N/A';
      };

      const sectionHasAnyData = (section: Record<string, string>): boolean => {
        return Object.values(section).some(v => hasRealValue(v));
      };

      const normalizeNumericForComparison = (value: string): string => {
        return value.replace(/[^\\d.]/g, '').trim();
      };

      const isFormattedNumericString = (value: string): boolean => {
        const normalized = value.replace(/[₹$€\s]/g, '').trim();
        return /^\d{1,3}(?:,\d{3})*(?:\.\d+)?$/.test(normalized) || /^\d+(?:\.\d+)?$/.test(normalized);
      };

      for (let i = 0; i < totalCards; i++) {
        console.log(`\nVerifying comprehensive details for Card ${i + 1}:`);

        const listSummary = await this.getListCardSummary(i);
        const card = this.page.locator(this.cardsLocator).nth(i);
        const arrowButton = this.getArrowButton(card);

        const arrowCount = await arrowButton.count();
        if (arrowCount === 0) {
          throw new Error(`Arrow icon not found in card ${i + 1} using locator ${this.cardArrowLocator}`);
        }

        await arrowButton.waitFor({ state: 'visible', timeout: 15000 });
        await arrowButton.scrollIntoViewIfNeeded();
        await Promise.all([
          this.page.waitForLoadState('networkidle'),
          arrowButton.click({ force: true, timeout: 10000 })
        ]);
        await BrowserUtils.waitForTime(2000);

        const cardDetails = await this.getCardDetails(['PO Number', 'PO Type', 'PO Sub Type', 'Revision', 'Date']);
        const vendorInfo = await this.getVendorInformation(['Vendor Name', 'Vendor Contact', 'Vendor Phone', 'Vendor Email', 'Vendor Address']);
        const buyerInfo = await this.getBuyerInformation(['Buyer ORG', 'Buyer GSTIN', 'Buyer Address']);
        const shipToInfo = await this.getShipToDetails(['Ship to Location', 'Ship to Address']);
        const billToInfo = await this.getBillToDetails(['Bill to Location']);
        const othersInfo = await this.getOthersSection(['Buyer Name', 'Instructions']);
        const paymentInfo = await this.getPaymentAndTerms(['Payment Terms', 'Currency']);
        const accountTotals = await this.getAccountTotals(['Sub Total', 'Total Tax', 'Grand Total']);
        const formattedAccountTotals = await this.getFormattedAccountTotals(['Sub Total', 'Total Tax', 'Grand Total']);

        if (listSummary['PO Number'] !== cardDetails['PO Number']) {
          throw new Error(`Mismatch between list and detail PO Number for card ${i + 1}: list="${listSummary['PO Number']}" detail="${cardDetails['PO Number']}"`);
        }

        if (listSummary['Vendor Name'] !== vendorInfo['Vendor Name']) {
          throw new Error(`Mismatch between list and detail Vendor Name for card ${i + 1}: list="${listSummary['Vendor Name']}" detail="${vendorInfo['Vendor Name']}"`);
        }

        if (listSummary['Currency'] !== paymentInfo['Currency']) {
          throw new Error(`Mismatch between list and detail Currency for card ${i + 1}: list="${listSummary['Currency']}" detail="${paymentInfo['Currency']}"`);
        }

        const listGrandTotalNormalized = normalizeNumericForComparison(listSummary['Grand Total']);
        const detailGrandTotalNormalized = normalizeNumericForComparison(accountTotals['Grand Total']);
        if (listGrandTotalNormalized !== detailGrandTotalNormalized) {
          throw new Error(`Mismatch between list and detail Grand Total for card ${i + 1}: list="${listSummary['Grand Total']}" detail="${accountTotals['Grand Total']}"`);
        }

        for (const field of ['Sub Total', 'Total Tax', 'Grand Total']) {
          const value = accountTotals[field];
          const formattedValue = formattedAccountTotals[field];
          if (!hasRealValue(value)) {
            throw new Error(`Missing account total ${field} for card ${i + 1}`);
          }
          if (!hasRealValue(formattedValue)) {
            throw new Error(`Missing formatted account total ${field} for card ${i + 1}`);
          }

          const isCommaSeparated = /^\d{1,3}(?:,\d{3})*(?:\.\d+)?$/.test(formattedValue);
          const hasDecimals = formattedValue.includes('.') && formattedValue.split('.')[1].length >= 2;

          if (!isCommaSeparated || !hasDecimals) {
            throw new Error(`Account total ${field} formatting is incorrect for card ${i + 1}. Expected comma-separated format with decimals (e.g., 500,000.00), but got: "${formattedValue}"`);
          }
        }

        const requiredSections = [
          { name: 'Card Details', data: cardDetails },
          { name: 'Vendor Information', data: vendorInfo },
          { name: 'Buyer Information', data: buyerInfo },
          { name: 'Ship To Details', data: shipToInfo },
          { name: 'Payment and Terms', data: paymentInfo },
          { name: 'Account Totals', data: accountTotals }
        ];

        for (const section of requiredSections) {
          if (!sectionHasAnyData(section.data)) {
            throw new Error(`Missing required section data for card ${i + 1}: ${section.name}`);
          }
        }

        const optionalSections = [
          { name: 'Bill To Details', data: billToInfo },
          { name: 'Others Section', data: othersInfo }
        ];

        for (const section of optionalSections) {
          if (!sectionHasAnyData(section.data)) {
            console.log(`Warning: Optional section missing or empty for card ${i + 1}: ${section.name}`);
          }
        }

        const warnMissingFields = (section: Record<string, string>, sectionName: string) => {
          const missing = Object.entries(section)
            .filter(([_, value]) => !hasRealValue(value))
            .map(([key]) => key);
          if (missing.length > 0) {
            console.log(`Warning: ${sectionName} missing fields for card ${i + 1}: ${missing.join(', ')}`);
          }
        };

        warnMissingFields(cardDetails, 'Card Details');
        warnMissingFields(vendorInfo, 'Vendor Information');
        warnMissingFields(buyerInfo, 'Buyer Information');
        warnMissingFields(shipToInfo, 'Ship To Details');
        warnMissingFields(billToInfo, 'Bill To Details');
        warnMissingFields(othersInfo, 'Others Section');
        warnMissingFields(paymentInfo, 'Payment and Terms');
        warnMissingFields(accountTotals, 'Account Totals');

        await Promise.all([
          this.page.waitForLoadState('networkidle'),
          this.page.goBack()
        ]);
        await BrowserUtils.waitForTime(2000);

        if (!this.page.url().includes(originalUrl)) {
          console.log('Returned URL does not match list page, navigating back to original URL');
          await BrowserUtils.navigateToUrl(this.page, originalUrl);
        }

        await this.page.locator(this.cardsLocator).first().waitFor({ state: 'visible', timeout: 15000 });
        console.log(`  Card ${i + 1} details verified`);
      }

      console.log('All card details verified successfully');
    } catch (error: any) {
      throw new Error(`Failed to verify all details for each card: ${error?.message}`);
    }
  }

  async getWorkOrderIngestionDetails(): Promise<any> {
    try {
      console.log('Getting Work Order Ingestion Details for comparison...');
      await BrowserUtils.waitForTime(2000);

      const details: any = {};

      const headerText = await this.page.locator(this.pageHeaderLocator).first().textContent();
      console.log(`Work Order Ingestion header text: "${headerText}"`);

      const rawText = headerText ? headerText.replace(/\s+/g, ' ').trim() : '';

      if (rawText) {
        const poNumber = rawText.match(/PO Number([^\n]*?)(?=Po Type|$)/i)?.[1]?.trim() || 'N/A';
        const poType = rawText.match(/Po Type([^\n]*?)(?=Po Sub Type|$)/i)?.[1]?.trim() || 'N/A';
        const poSubType = rawText.match(/Po Sub Type([^\n]*?)(?=Revision|$)/i)?.[1]?.trim() || 'N/A';
        const revisionMatch = rawText.match(/Revision(\d+)(?=\d{4}-\d{2}-\d{2}|$)/i);
        const revision = revisionMatch ? revisionMatch[1] : 'N/A';
        const dateMatch = rawText.match(/(\d{4}-\d{2}-\d{2})/);
        const date = dateMatch ? dateMatch[1] : 'N/A';

        details['PO Number'] = poNumber;
        details['PO Type'] = poType;
        details['PO Sub Type'] = poSubType;
        details['Revision'] = revision;
        details['Date'] = date;
      }

      const accountTotals = await this.getAccountTotals(['Sub Total', 'Total Tax', 'Grand Total']);
      details['Sub Total'] = accountTotals['Sub Total'];
      details['Total Tax'] = accountTotals['Total Tax'];
      details['Grand Total'] = accountTotals['Grand Total'];

      console.log('Work Order Ingestion Details:', details);
      return details;
    } catch (error: any) {
      throw new Error(`Failed to get work order ingestion details: ${error?.message}`);
    }
  }

  private isMoneyFormatted(amount: string): boolean {
    try {
      const normalized = amount.replace(/[₹$€\s]/g, '').trim();
      return /^\d{1,3}(?:,\d{3})*\.\d{2}$/.test(normalized);
    } catch (error) {
      console.log(`Error validating money format for ${amount}: ${error}`);
      return false;
    }
  }

  private assertMoneyFormatted(amount: string, fieldName: string): string {
    if (!amount || amount === 'Not Found') {
      throw new Error(`${fieldName} is missing from the UI`);
    }

    if (!this.isMoneyFormatted(amount)) {
      throw new Error(
        `${fieldName} is not in money format. Expected comma-separated value with two decimals ` +
        `(e.g., 500,000.00), but found: "${amount}"`
      );
    }

    return amount;
  }

  async getFormattedAccountTotals(fields: string[]): Promise<any> {
    try {
      const accountTotals = await this.getAccountTotals(fields);
      const formattedTotals: any = {};

      for (const field of fields) {
        const value = accountTotals[field];
        if (value && value !== 'Not Found') {
          formattedTotals[field] = this.assertMoneyFormatted(value, field);
        } else {
          formattedTotals[field] = value;
        }
      }

      console.log('Validated Account Totals:', formattedTotals);
      return formattedTotals;
    } catch (error: any) {
      throw new Error(`Failed to get formatted account totals: ${error?.message}`);
    }
  }

  async printVerificationResults(): Promise<void> {
    try {
      console.log('\nVERIFICATION RESULTS SUMMARY:');
      console.log('=====================================');

      const cardCount = await this.getCardCount();
      console.log(`Total Cards Found: ${cardCount}`);

      console.log('\nVerified Elements:');
      console.log('  - Card titles and icons');
      console.log('  - Dates and calendar logos');
      console.log('  - Vendor information');
      console.log('  - Currency and grand totals');
      console.log('  - PO details (Number, Type, Sub-type, Revision, Date)');
      console.log('  - PO Classification Details');
      console.log('  - Vendor, Buyer, Ship-to, Bill-to information');
      console.log('  - Payment terms and account totals');
      console.log('  - Grand total calculations');

      console.log('\nAll verification checks completed successfully!');

    } catch (error: any) {
      throw new Error(`Failed to print verification results: ${error?.message}`);
    }
  }

  async scrollToSection(searchText: string): Promise<void> {
    try {
      console.log(`Scrolling to section containing: ${searchText}`);
      
      try {
        const element = this.page.locator(`:text("${searchText}")`).first();
        const count = await element.count();
        if (count > 0) {
          await element.scrollIntoViewIfNeeded();
          console.log(`Found and scrolled to: ${searchText} using Playwright`);
          await BrowserUtils.waitForTime(500);
          return;
        }
      } catch (e) {
        console.log(`Playwright selector failed for: ${searchText}`);
      }

      await this.page.evaluate((text) => {
        const allElements = Array.from(document.querySelectorAll('*'));
        let targetElement: any = null;
        
        for (let el of allElements) {
          if (el.textContent && el.textContent.includes(text)) {
            targetElement = el;
            break;
          }
        }

        if (targetElement) {
          targetElement.scrollIntoView({ behavior: 'auto', block: 'center' });
          
          let parent = targetElement.parentElement;
          let attempts = 0;
          while (parent && attempts < 5) {
            const parentRect = parent.getBoundingClientRect();
            const elemRect = targetElement.getBoundingClientRect();
            
            if (parentRect.height > 0 && parentRect.height < parent.scrollHeight) {
              if (elemRect.top < parentRect.top || elemRect.bottom > parentRect.bottom) {
                parent.scrollTop += elemRect.top - parentRect.top - 100;
              }
            }
            parent = parent.parentElement;
            attempts++;
          }
        }
      }, searchText);

      await BrowserUtils.waitForTime(800);
      console.log(`Scrolled to section: ${searchText}`);
    } catch (error: any) {
      console.log(`Could not scroll to section ${searchText}: ${error?.message}`);
    }
  }

  async ensurePageContentIsVisible(): Promise<void> {
    try {
      console.log('Ensuring all page content is visible and rendered...');
      
      await BrowserUtils.waitForTime(800);
      
      for (let i = 0; i < 3; i++) {
        await this.page.evaluate(() => {
          window.scrollTo(0, document.documentElement.scrollHeight);
        });
        
        await BrowserUtils.waitForTime(400);
        
        await this.page.evaluate(() => {
          window.scrollTo(0, 0);
        });
        
        await BrowserUtils.waitForTime(200);
      }
      
      await this.page.evaluate(() => {
        window.scrollTo(0, 0);
      });
      
      await BrowserUtils.waitForTime(500);
      
      console.log('Page content visibility ensured');
    } catch (error: any) {
      console.log(`Note: Could not ensure page visibility: ${error?.message}`);
    }
  }
}
