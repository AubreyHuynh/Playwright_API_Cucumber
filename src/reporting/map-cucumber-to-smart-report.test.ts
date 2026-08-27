import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { CucumberFeature } from './cucumber-report.types';
import { mapCucumberJsonToResults } from './map-cucumber-to-smart-report';

test('maps a pending scenario with passed hooks to skipped', () => {
  const features: CucumberFeature[] = [
    {
      uri: 'features/reporting/report-statuses.feature',
      name: 'Report status examples',
      elements: [
        {
          id: 'skipped-example',
          name: 'Skipped scenario example',
          type: 'scenario',
          steps: [
            { keyword: 'Before', hidden: true, result: { status: 'passed' } },
            {
              keyword: 'Given ',
              name: 'a skipped report example',
              result: { status: 'pending' },
            },
            { keyword: 'After', hidden: true, result: { status: 'passed' } },
          ],
        },
      ],
    },
  ];

  const [result] = mapCucumberJsonToResults(features);

  assert.equal(result.status, 'skipped');
  assert.equal(result.outcome, 'skipped');
});
