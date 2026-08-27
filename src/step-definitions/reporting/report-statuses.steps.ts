import { Given } from '@cucumber/cucumber';

Given('a passing report example', function () {
  // Completing the step demonstrates a passed scenario.
});

Given('a failing report example', function () {
  throw new Error('Intentional failure used to demonstrate failed report output.');
});

Given('a skipped report example', function () {
  return 'pending';
});
