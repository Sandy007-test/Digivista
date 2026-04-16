import { Given, Then } from '@cucumber/cucumber';

Given('a dummy test step is executed', async function () {
  // Simulating an action
  console.log('Dummy action inside Playwright step...');
});

Then('the dummy test should pass', async function () {
  // Simulating a successful assertion
  console.log('Asserting dummy test success!');
});
