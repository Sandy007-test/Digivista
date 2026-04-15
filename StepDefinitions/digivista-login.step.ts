import { Given, When, Then } from '@cucumber/cucumber';
import { DigivistaLoginPage } from '../pages/loginPage';
import { Environment } from '../utils/Environment';

let loginPage: DigivistaLoginPage;
let latestErrorMessage = '';

function resolveCredential(input: string, field: 'username' | 'password'): string {
	const key = input.trim().toLowerCase();
	if (key === 'valid') return field === 'username' ? Environment.USERNAME : Environment.PASSWORD;
	if (key === 'invalid') return field === 'username' ? 'invaliduser' : 'invalidpassword';
	return '';
}

Given('user navigates to the application login page', { timeout: 30000 }, async function () {
	loginPage = new DigivistaLoginPage(this.page);
	await loginPage.navigateToLoginPage();
});

When('user attempts login using {string} username and {string} password', { timeout: 30000 }, async function (usernameInput: string, passwordInput: string) {
	latestErrorMessage = '';

	const username = resolveCredential(usernameInput, 'username');
	const password = resolveCredential(passwordInput, 'password');

	if (username) {
		await loginPage.enterUsername(username);
	}

	if (password) {
		await loginPage.enterPassword(password);
	}

	
	await loginPage.clickSubmitButton();
});

Then('login outcome should be {string} with message {string}', { timeout: 30000 }, async function (outcome: string, expectedMessage: string) {
	const normalizedOutcome = outcome.trim().toLowerCase();
    console.log(`Verifying login outcome: "${normalizedOutcome}" with expected message: "${expectedMessage}"`);
	
    if (normalizedOutcome === 'success') {
		const currentUrl = await loginPage.getCurrentUrl();
		if (currentUrl.toLowerCase().includes('login')) {
			throw new Error(`Expected successful login but still on login page: ${currentUrl}`);
		}
		return;
	}

	latestErrorMessage =
		(await loginPage.getErrorMessage()) ||
		(await loginPage.getUsernameValidationError()) ||
		(await loginPage.getPasswordValidationError()) ||
		'';

	if (!latestErrorMessage) {
		throw new Error('Expected login failure message, but no error message was found.');
	}

	if (!latestErrorMessage.toLowerCase().includes(expectedMessage.trim().toLowerCase())) {
		throw new Error(`Expected message "${expectedMessage}", but got "${latestErrorMessage}"`);
	}
});

