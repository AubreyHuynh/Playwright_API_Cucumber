import * as fs from 'fs';
import * as path from 'path';
import type {
  generateHtml as GenerateHtmlType,
  HtmlGeneratorData,
} from 'playwright-smart-reporter/dist/generators/html-generator';
import type { icon as IconType } from 'playwright-smart-reporter/dist/generators/icon-provider';
import type { CucumberFeature } from './cucumber-report.types';
import { mapCucumberJsonToResults } from './map-cucumber-to-smart-report';
import { restrictThemeOptions } from './smart-report-theme';

const REPORTS_DIR = path.resolve(__dirname, '../../reports');
const CUCUMBER_JSON_PATH = path.join(REPORTS_DIR, 'cucumber-report.json');
const PUBLISHABLE_REPORT_PATH = path.join(REPORTS_DIR, 'index.html');

function pad(n: number, width = 2): string {
  return String(n).padStart(width, '0');
}

/** DD-MM-YYYY-HH-MM-SS-mmm in UTC, so report file names sort chronologically, don't depend on the machine's local timezone, and stay unique down to the millisecond. */
function formatUtcTimestamp(date: Date): string {
  const day = pad(date.getUTCDate());
  const month = pad(date.getUTCMonth() + 1);
  const year = date.getUTCFullYear();
  const hours = pad(date.getUTCHours());
  const minutes = pad(date.getUTCMinutes());
  const seconds = pad(date.getUTCSeconds());
  const millis = pad(date.getUTCMilliseconds(), 3);
  return `${day}-${month}-${year}-${hours}-${minutes}-${seconds}-${millis}`;
}

/**
 * playwright-smart-reporter's package.json only declares "." and
 * "./quarantine" in its "exports" map, so Node refuses subpath requires like
 * `playwright-smart-reporter/dist/generators/html-generator` even though the
 * files exist (ERR_PACKAGE_PATH_NOT_EXPORTED). This project runs on
 * Cucumber, not the `@playwright/test` runner the package's public
 * `SmartReporter` class expects to be driven by, so the only way to reuse
 * its actual HTML/CSS/JS (rather than reimplementing it) is to call its
 * internal `generateHtml`/`icon` functions directly by filesystem path,
 * bypassing package-specifier resolution (and its "exports" enforcement)
 * entirely. These are unversioned internals: a future release of the
 * package could rename or remove them without a semver-major bump.
 */
function requireInternal<T>(packageName: string, subpath: string): T {
  const mainEntry = require.resolve(packageName);
  const packageRoot = path.dirname(path.dirname(mainEntry)); // strips "dist/<main>.js"
  const resolved = path.join(packageRoot, subpath);
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require(resolved) as T;
}

/**
 * The timestamp is second-precision, so two runs within the same second
 * (e.g. `npm run report` invoked twice back to back) would otherwise collide
 * on the same file name. Appending `-2`, `-3`, ... guarantees a run never
 * overwrites a previous report's file.
 */
function uniqueOutputPath(baseName: string): string {
  let candidate = path.join(REPORTS_DIR, `${baseName}.html`);
  let attempt = 2;
  while (fs.existsSync(candidate)) {
    candidate = path.join(REPORTS_DIR, `${baseName}-${attempt}.html`);
    attempt += 1;
  }
  return candidate;
}

function loadCucumberFeatures(): CucumberFeature[] {
  if (!fs.existsSync(CUCUMBER_JSON_PATH)) {
    throw new Error(
      `No cucumber-report.json found at ${CUCUMBER_JSON_PATH}. Run the suite first (e.g. "npm test"), then "npm run report".`,
    );
  }
  return JSON.parse(fs.readFileSync(CUCUMBER_JSON_PATH, 'utf8')) as CucumberFeature[];
}

function main(): void {
  const features = loadCucumberFeatures();
  const results = mapCucumberJsonToResults(features);

  const { generateHtml } = requireInternal<{ generateHtml: typeof GenerateHtmlType }>(
    'playwright-smart-reporter',
    'dist/generators/html-generator.js',
  );
  const { icon } = requireInternal<{ icon: typeof IconType }>(
    'playwright-smart-reporter',
    'dist/generators/icon-provider.js',
  );

  // Cucumber runs sequentially by default (or across N workers with
  // --parallel), so summing scenario durations is only an approximation of
  // wall-clock time — good enough for the report's elapsed-time display.
  const totalDurationMs = results.reduce((sum, r) => sum + r.duration, 0);

  const data: HtmlGeneratorData = {
    results,
    history: { runs: [], tests: {} },
    startTime: Date.now() - totalDurationMs,
    options: {
      theme: { preset: 'default' },
      branding: { title: 'Restful Booker API Automation' },
      // This suite makes HTTP calls, not browser pages — there are no
      // screenshots, videos, or traces to show.
      enableGalleryView: false,
      enableTraceViewer: false,
      // No persisted run history is fed in yet, so history-dependent views
      // would only ever show empty state.
      enableComparison: false,
      enableAIRecommendations: false,
      enableAISuiteHealth: false,
      enableTrendsView: false,
      enableHistoryDrilldown: false,
      exportJson: true,
      exportJunit: true,
      cspSafe: false,
    },
  };

  const { html } = generateHtml(data);
  const themed = restrictThemeOptions(html, icon);

  fs.mkdirSync(REPORTS_DIR, { recursive: true });
  const outputPath = uniqueOutputPath(`Report-${formatUtcTimestamp(new Date())}`);
  fs.writeFileSync(outputPath, themed, 'utf8');
  fs.writeFileSync(PUBLISHABLE_REPORT_PATH, themed, 'utf8');

  const passed = results.filter((r) => r.status === 'passed').length;
  const failed = results.filter((r) => r.status === 'failed').length;
  const skipped = results.filter((r) => r.status === 'skipped').length;
  console.log(
    `Report written to ${outputPath} and ${PUBLISHABLE_REPORT_PATH} ` +
      `(${passed} passed, ${failed} failed, ${skipped} skipped)`,
  );
}

main();
