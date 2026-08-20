const common = [
  'features/**/*.feature',
  '--require-module ts-node/register',
  // The World module must be required explicitly. Hooks and steps only
  // reference `ApiWorld` in type positions, so TypeScript elides those
  // imports and `setWorldConstructor` would never run — leaving scenarios
  // on Cucumber's default World, without any of ApiWorld's methods.
  '--require src/world/**/*.ts',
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
  /**
   * CI runs the whole suite (no tag filter) so a scenario is never skipped
   * just because it carries only one of the tags. One retry absorbs the
   * occasional blip from the shared public Restful Booker instance without
   * hiding a genuinely failing scenario — a real failure fails twice.
   */
  ci: `${common} --retry 1`,
  /** The World is per-scenario with no shared state, so scenarios parallelize safely. */
  parallel: `${common} --parallel 4`,
};
