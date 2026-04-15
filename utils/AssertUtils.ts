/**
 * Reusable assertion methods for test validations
 */
export class AssertUtils {
  /**
   * Assert that two values are equal
   */
  static assertEquals(
    actual: any,
    expected: any,
    message?: string
  ): void {
    if (actual !== expected) {
      const errorMsg = message || `Expected: ${expected}, but got: ${actual}`;
      console.log(`Assertion Failed: ${errorMsg}`);
      throw new Error(errorMsg);
    }
    console.log(`Assert Passed: ${message || `${actual} === ${expected}`}`);
  }

  /**
   * Assert that value is true
   */
  static assertTrue(condition: boolean, message?: string): void {
    if (!condition) {
      const errorMsg = message || 'Expected condition to be true';
      console.log(`Assertion Failed: ${errorMsg}`);
      throw new Error(errorMsg);
    }
    console.log(`Assert Passed: ${message || 'Condition is true'}`);
  }

  /**
   * Assert that value is false
   */
  static assertFalse(condition: boolean, message?: string): void {
    if (condition) {
      const errorMsg = message || 'Expected condition to be false';
      console.log(`Assertion Failed: ${errorMsg}`);
      throw new Error(errorMsg);
    }
    console.log(`Assert Passed: ${message || 'Condition is false'}`);
  }

  /**
   * Assert that value is not null
   */
  static assertNotNull(value: any, message?: string): void {
    if (value === null || value === undefined) {
      const errorMsg = message || 'Expected value to not be null or undefined';
      console.log(`Assertion Failed: ${errorMsg}`);
      throw new Error(errorMsg);
    }
    console.log(`Assert Passed: ${message || 'Value is not null'}`);
  }

  /**
   * Assert that value is null
   */
  static assertNull(value: any, message?: string): void {
    if (value !== null && value !== undefined) {
      const errorMsg = message || 'Expected value to be null or undefined';
      console.log(`Assertion Failed: ${errorMsg}`);
      throw new Error(errorMsg);
    }
    console.log(`Assert Passed: ${message || 'Value is null'}`);
  }

  /**
   * Assert that string contains substring
   */
  static assertContains(
    text: string,
    substring: string,
    message?: string
  ): void {
    if (!text.includes(substring)) {
      const errorMsg = message || `Expected "${text}" to contain "${substring}"`;
      console.log(`Assertion Failed: ${errorMsg}`);
      throw new Error(errorMsg);
    }
    console.log(`Assert Passed: ${message || `"${text}" contains "${substring}"`}`);
  }

  /**
   * Assert that string does not contain substring
   */
  static assertNotContains(
    text: string,
    substring: string,
    message?: string
  ): void {
    if (text.includes(substring)) {
      const errorMsg = message || `Expected "${text}" to not contain "${substring}"`;
      console.log(`Assertion Failed: ${errorMsg}`);
      throw new Error(errorMsg);
    }
    console.log(`Assert Passed: ${message || `"${text}" does not contain "${substring}"`}`);
  }

  /**
   * Assert URL matches pattern
   */
  static assertUrlContains(currentUrl: string, urlPart: string, message?: string): void {
    if (!currentUrl.includes(urlPart)) {
      const errorMsg = message || `Expected URL to contain "${urlPart}", but got "${currentUrl}"`;
      console.log(`Assertion Failed: ${errorMsg}`);
      throw new Error(errorMsg);
    }
    console.log(`Assert Passed: ${message || `URL contains "${urlPart}"`}`);
  }

  /**
   * Assert title equals
   */
  static assertTitleEquals(title: string, expectedTitle: string, message?: string): void {
    if (title !== expectedTitle) {
      const errorMsg = message || `Expected title "${expectedTitle}", but got "${title}"`;
      console.log(`Assertion Failed: ${errorMsg}`);
      throw new Error(errorMsg);
    }
    console.log(`Assert Passed: ${message || `Title is "${title}"`}`);
  }

  /**
   * Assert title contains
   */
  static assertTitleContains(title: string, substring: string, message?: string): void {
    if (!title.includes(substring)) {
      const errorMsg = message || `Expected title to contain "${substring}", but got "${title}"`;
      console.log(`Assertion Failed: ${errorMsg}`);
      throw new Error(errorMsg);
    }
    console.log(`Assert Passed: ${message || `Title contains "${substring}"`}`);
  }

  /**
   * Assert array has length
   */
  static assertArrayLength(arr: any[], length: number, message?: string): void {
    if (arr.length !== length) {
      const errorMsg = message || `Expected array length ${length}, but got ${arr.length}`;
      console.log(`Assertion Failed: ${errorMsg}`);
      throw new Error(errorMsg);
    }
    console.log(`Assert Passed: ${message || `Array length is ${length}`}`);
  }

  /**
   * Assert array contains value
   */
  static assertArrayContains(arr: any[], value: any, message?: string): void {
    if (!arr.includes(value)) {
      const errorMsg = message || `Expected array to contain "${value}"`;
      console.log(`Assertion Failed: ${errorMsg}`);
      throw new Error(errorMsg);
    }
    console.log(`Assert Passed: ${message || `Array contains "${value}"`}`);
  }

  /**
   * Assert value matches regex
   */
  static assertMatches(value: string, pattern: RegExp, message?: string): void {
    if (!pattern.test(value)) {
      const errorMsg = message || `Expected "${value}" to match pattern "${pattern}"`;
      console.log(`Assertion Failed: ${errorMsg}`);
      throw new Error(errorMsg);
    }
    console.log(`Assert Passed: ${message || `"${value}" matches pattern`}`);
  }

  /**
   * Assert that a condition is true, with custom error handling
   */
  static softAssert(condition: boolean, message: string): boolean {
    if (!condition) {
      console.log(`Soft Assertion Failed: ${message}`);
      return false;
    }
    console.log(`Soft Assert Passed: ${message}`);
    return true;
  }

  /**
   * Fail test with message
   */
  static fail(message: string): void {
    console.log(`Test Failed: ${message}`);
    throw new Error(message);
  }
}
