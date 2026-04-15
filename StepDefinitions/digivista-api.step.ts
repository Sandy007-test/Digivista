import { When, Then } from '@cucumber/cucumber';
import { AssertUtils } from '../utils/AssertUtils';

/**
 * Step definitions for Digivista API tests
 */
When('I authenticate with username {string} and password {string}', async function (username: string, password: string) {
  try {
    console.log(`\nAuthenticating user: ${username}`);

    const requestData = {
      userName: username,
      password: password,
      forceLogin: false,
      slotId: null,
      RemoteUrl: "1"
    };

    const response = await this.apiRequest.post('/Execution/api/RemoteGateway/AuthenticateUser', {
      data: requestData,
      headers: {
        'Accept': 'application/json, text/plain, */*',
        'Accept-Language': 'en-US,en;q=0.9',
        'Connection': 'keep-alive',
        'Origin': 'https://digivista-test.vertiv.com',
        'Referer': 'https://digivista-test.vertiv.com/DigivistaDocumentManagementSystem/login',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36'
      }
    });

    const responseBody = await response.text();

    // Attach request and response details to Allure report
    this.attach(Buffer.from('Request Body:\n' + JSON.stringify(requestData, null, 2)), 'text/plain');
    this.attach(Buffer.from('Response Status:\n' + response.status().toString()), 'text/plain');
    const headersObj = { ...response.headers };
    this.attach(Buffer.from('Response Headers:\n' + JSON.stringify(headersObj, null, 2)), 'text/plain');
    this.attach(Buffer.from('Response Body:\n' + responseBody), 'text/plain');

    // Store API details for later use
    this.apiRequestData = requestData;
    this.apiResponse = response;
    this.apiResponseBody = responseBody;

    this.lastApiResponse = response;
    this.lastResponseBody = responseBody;
    console.log(`Authentication request sent, status: ${response.status()}`);
  } catch (error: any) {
    AssertUtils.fail(`Authentication failed: ${error?.message}`);
  }
});

Then('the authentication should be successful', async function () {
  try {
    console.log('\nVerifying authentication response...');
    AssertUtils.assertTrue(this.lastApiResponse.status() === 200, `Expected status 200, got ${this.lastApiResponse.status()}`);
    const responseBody = JSON.parse(this.lastResponseBody);
    console.log('Authentication successful');
    // Optionally, check response body for success indicators
  } catch (error: any) {
    AssertUtils.fail(`Authentication verification failed: ${error?.message}`);
  }
});