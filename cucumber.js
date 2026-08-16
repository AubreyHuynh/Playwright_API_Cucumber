const common = [
  'features/**/*.feature',
  '--require-module ts-node/register',
  '--require src/hooks/**/*.ts',
  '--require src/step-definitions/**/*.ts',
  '--format progress-bar',
  '--format html:reports/cucumber-report.html',
  '--format json:reports/cucumber-report.json',
  '--format junit:reports/junit-report.xml',
].join(' ');

module.exports = {
  default: common,
  smoke: `${common} --tags "@smoke"`,
  regression: `${common} --tags "@regression"`,
};
