import type { TestResultData, StepData, AttachmentData } from 'playwright-smart-reporter/dist/types';
import type { CucumberElement, CucumberFeature, CucumberStep } from './cucumber-report.types';

const NANOS_PER_MS = 1_000_000;

function toMs(durationNanos: number | undefined): number {
  return (durationNanos ?? 0) / NANOS_PER_MS;
}

/**
 * Cucumber has no built-in "flaky"/"unexpected failure" distinction like
 * Playwright Test does, so status is derived purely from step outcomes.
 * `undefined`/`ambiguous` steps (missing or duplicate step definitions) are
 * treated as failures rather than skips — they indicate a broken suite, not
 * an intentionally skipped scenario.
 */
function scenarioStatus(steps: CucumberStep[]): TestResultData['status'] {
  const statuses = steps.map((s) => s.result?.status);
  if (statuses.includes('failed')) return 'failed';
  if (statuses.includes('ambiguous') || statuses.includes('undefined')) return 'failed';

  const scenarioStatuses = steps.filter((step) => !step.hidden).map((step) => step.result?.status);
  if (
    scenarioStatuses.length > 0 &&
    scenarioStatuses.every((status) => status === 'skipped' || status === 'pending')
  ) {
    return 'skipped';
  }
  return 'passed';
}

function firstFailureMessage(steps: CucumberStep[]): string | undefined {
  return steps.find((s) => s.result?.status === 'failed')?.result?.error_message;
}

function mapSteps(steps: CucumberStep[]): StepData[] {
  return steps
    .filter((s) => !s.hidden)
    .map((s) => ({
      title: `${(s.keyword ?? '').trim()} ${s.name ?? ''}`.trim(),
      duration: toMs(s.result?.duration),
      category: 'step',
    }));
}

/**
 * hooks.ts attaches the sanitized last request/response as a JSON blob via
 * `world.attach(json, 'application/json')` when a scenario fails. Cucumber's
 * JSON formatter stores that as a base64 `embeddings` entry on whichever step
 * was executing (here, the hidden After-hook step). Anything that isn't a
 * base64-encoded JSON payload is left alone rather than guessed at.
 */
function extractDebugAttachment(steps: CucumberStep[]): AttachmentData | undefined {
  for (const step of steps) {
    for (const embedding of step.embeddings ?? []) {
      const mimeType = embedding.mime_type ?? embedding.mimeType ?? embedding.media?.type;
      if (mimeType !== 'application/json') continue;
      try {
        const decoded = Buffer.from(embedding.data, 'base64').toString('utf8');
        JSON.parse(decoded);
        return {
          screenshots: [],
          videos: [],
          traces: [],
          custom: [{ name: 'Failure Debug Info', contentType: 'application/json', body: decoded }],
        };
      } catch {
        continue;
      }
    }
  }
  return undefined;
}

function mapElement(feature: CucumberFeature, element: CucumberElement): TestResultData {
  const status = scenarioStatus(element.steps);
  const duration = element.steps.reduce((sum, s) => sum + toMs(s.result?.duration), 0);
  const file = feature.uri.split('\\').join('/');

  return {
    testId: `${file}::${element.id}`,
    title: element.name,
    file,
    status,
    duration,
    error: firstFailureMessage(element.steps),
    // Cucumber's JSON formatter only records the final attempt, so per-attempt
    // retry data isn't recoverable from it.
    retry: 0,
    outcome: status === 'passed' ? 'expected' : status === 'failed' ? 'unexpected' : 'skipped',
    steps: mapSteps(element.steps),
    history: [],
    tags: (element.tags ?? []).map((t) => t.name),
    suite: feature.name,
    suites: [feature.name],
    attachments: extractDebugAttachment(element.steps),
  };
}

export function mapCucumberJsonToResults(features: CucumberFeature[]): TestResultData[] {
  return features.flatMap((feature) =>
    feature.elements.filter((el) => el.type === 'scenario').map((el) => mapElement(feature, el)),
  );
}
