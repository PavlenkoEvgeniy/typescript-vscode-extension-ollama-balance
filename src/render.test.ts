'use strict';

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { RawResponse, RequestError } from './http';
import { parseBalance } from './quota';
import {
  DASHBOARD_URL,
  ICON,
  legacyDetailsItems,
  Snapshot,
  shortText,
  tooltipMarkdown,
  View,
} from './render';

const FETCHED = new Date('2026-10-01T00:00:00Z');
const RAW: RawResponse = {
  url: 'https://ollama.com/api/balance',
  status: 200,
  body: '{}',
  receivedAt: FETCHED,
};

// The money branch, as `GET /api/balance` documents it for new plans.
const CREDITS_BODY = {
  included: {
    balance_usd: 72.5,
    allowance_usd: 100,
    period: { from: '2026-09-15T09:30:00Z', until: '2026-10-15T09:30:00Z' },
  },
  purchased: { balance_usd: 25 },
};

// The legacy branch with monthly, weekly and the 5-hour session windows.
const PERCENT_BODY = {
  included: {
    monthly: { remaining_percent: 80, resets_at: '2026-10-31T00:00:00Z' },
    weekly: { remaining_percent: 40, resets_at: '2026-10-05T00:00:00Z' },
    session: { remaining_percent: 75, resets_at: '2026-10-01T07:00:00Z' },
  },
  purchased: { balance_usd: 25 },
};

function snapshotFrom(body: unknown): Snapshot {
  return {
    quota: {
      quota: parseBalance(body, RAW),
      raw: RAW,
      fetchedAt: FETCHED,
    },
  };
}

function credits(includedUsd: number, purchasedUsd: number, allowanceUsd: number): Snapshot {
  return snapshotFrom({
    included: { balance_usd: includedUsd, allowance_usd: allowanceUsd },
    purchased: { balance_usd: purchasedUsd },
  });
}

test('credits branch shows the Ollama icon and remaining amount', () => {
  const result = shortText({ phase: 'ok', snapshot: credits(72.5, 25, 100) });
  assert.equal(result.text, `${ICON} $97.50`);
  assert.equal(result.used, 0.275);
});

test('purchased credits do not hide plan exhaustion', () => {
  const result = shortText({ phase: 'ok', snapshot: credits(10, 500, 100) });
  assert.equal(result.text, `${ICON} $510.00`);
  assert.equal(result.used, 0.9);
});

test('legacy branch shows the used percentage of the primary window', () => {
  const result = shortText({
    phase: 'ok',
    snapshot: snapshotFrom({ included: { weekly: { remaining_percent: 40 } } }),
  });
  assert.equal(result.text, `${ICON} 60%`);
  assert.equal(result.used, 0.6);
});

test('legacy branch appends the 5-hour session percentage', () => {
  const result = shortText({ phase: 'ok', snapshot: snapshotFrom(PERCENT_BODY) });
  assert.equal(result.text, `${ICON} 20% (5h 25%)`);
  assert.ok(result.used !== undefined && Math.abs(result.used - 0.2) < 1e-9);
});

test('legacy weekly and session windows show both used percentages', () => {
  const snapshot = snapshotFrom({
    included: {
      session: { remaining_percent: 25, resets_at: '2026-10-01T07:00:00Z' },
      weekly: { remaining_percent: 40, resets_at: '2026-10-05T00:00:00Z' },
    },
  });
  assert.equal(shortText({ phase: 'ok', snapshot }).text, `${ICON} 60% (5h 75%)`);
});

test('legacy session-only response is not duplicated', () => {
  const snapshot = snapshotFrom({ included: { session: { remaining_percent: 75 } } });
  assert.equal(shortText({ phase: 'ok', snapshot }).text, `${ICON} 25%`);
});

test('legacy branch without windows shows a dash without product name', () => {
  const snapshot: Snapshot = {
    quota: {
      quota: { kind: 'percent', windows: [] },
      raw: RAW,
      fetchedAt: FETCHED,
    },
  };
  const result = shortText({ phase: 'ok', snapshot });
  assert.equal(result.text, `${ICON} —`);
  assert.equal(result.used, undefined);
  assert.ok(!result.text.includes('Ollama'));
});

test('no-key state omits the product name and points to the keys page', () => {
  const view: View = { phase: 'noKey' };
  assert.equal(shortText(view).text, `${ICON} no key`);
  const tooltip = tooltipMarkdown(view);
  assert.ok(tooltip.includes('No API key set'));
  assert.ok(tooltip.includes('https://ollama.com/settings/keys'));
  assert.ok(tooltip.includes('Set API Key…'));
});

test('stale value keeps the reading with the warning mark', () => {
  const snapshot = credits(72.5, 25, 100);
  const error = new RequestError('network', 'Network request failed: offline');
  const view: View = { phase: 'error', error, lastSnapshot: snapshot, lastUpdated: FETCHED };
  const result = shortText(view);
  assert.equal(result.text, `${ICON} $97.50 ⚠`);
  assert.equal(result.used, 0.275);
  assert.ok(tooltipMarkdown(view).includes('read before this failure'));
});

test('stale legacy value shows the used percentage with the warning mark', () => {
  const snapshot = snapshotFrom({ included: { weekly: { remaining_percent: 40 } } });
  const error = new RequestError('network', 'offline');
  const view: View = { phase: 'error', error, lastSnapshot: snapshot, lastUpdated: FETCHED };
  assert.equal(shortText(view).text, `${ICON} 60% ⚠`);
});

test('rejected key does not show stale data', () => {
  const snapshot = credits(72.5, 25, 100);
  const error = new RequestError('auth', 'ollama.com rejected the API key (HTTP 401/403).');
  const view: View = { phase: 'error', error, lastSnapshot: snapshot, lastUpdated: FETCHED };
  assert.equal(shortText(view).text, `${ICON} ⚠ bad key`);
  assert.ok(!tooltipMarkdown(view).includes('read before this failure'));
});

test('failures without a previous value show the short reason', () => {
  const shortFor = (error: RequestError): string =>
    shortText({ phase: 'error', error, lastSnapshot: undefined }).text;
  assert.equal(
    shortFor(new RequestError('network', 'offline')),
    `${ICON} ⚠ offline`,
  );
  assert.equal(
    shortFor(new RequestError('rateLimit', 'slow')),
    `${ICON} ⚠ rate limited`,
  );
  assert.equal(
    shortFor(new RequestError('http', '500', { status: 500 })),
    `${ICON} ⚠ HTTP 500`,
  );
  assert.equal(
    shortFor(new RequestError('parse', 'bad json')),
    `${ICON} ⚠ bad data`,
  );
});

test('legacy tooltip shows every window as a used percentage including the 5-hour session', () => {
  const tooltip = tooltipMarkdown({ phase: 'ok', snapshot: snapshotFrom(PERCENT_BODY) });
  assert.ok(tooltip.includes('Window usage:'));
  assert.ok(tooltip.includes('Session (5 hours): 25% used'));
  assert.ok(tooltip.includes('Weekly: 60% used'));
  assert.ok(tooltip.includes('Monthly: 20% used'));
  assert.ok(tooltip.includes('Monthly resets: 31-Oct-2026 00:00 UTC'));
  assert.ok(!tooltip.includes('left'));
  assert.ok(!tooltip.includes('Remaining monthly'));
});

test('legacy tooltip without windows says so', () => {
  const snapshot: Snapshot = {
    quota: { quota: { kind: 'percent', windows: [] }, raw: RAW, fetchedAt: FETCHED },
  };
  const tooltip = tooltipMarkdown({ phase: 'ok', snapshot });
  assert.ok(tooltip.includes('The response carried no usage windows.'));
});

test('legacy details list every window as a used percentage including the 5-hour session', () => {
  const quota = parseBalance(PERCENT_BODY, RAW);
  assert.ok(quota.kind === 'percent');
  const items = legacyDetailsItems(quota.windows);
  assert.deepEqual(
    items.map((item) => item.label),
    [
      '$(calendar) Monthly: 20% used',
      '$(calendar) Weekly: 60% used',
      '$(calendar) Session (5 hours): 25% used',
    ],
  );
  assert.deepEqual(
    items.map((item) => item.detail),
    ['Shown in the status bar', undefined, undefined],
  );
});

test('credits tooltip keeps the breakdown and product title', () => {
  const tooltip = tooltipMarkdown({ phase: 'ok', snapshot: credits(72.5, 25, 100) });
  assert.ok(tooltip.includes('**Ollama Balance**'));
  assert.ok(tooltip.includes('Remaining credits: **$97.50**'));
  assert.ok(tooltip.includes('Included: $72.50 of $100.00'));
  assert.ok(tooltip.includes('Purchased: $25.00'));
  assert.ok(tooltip.includes('Plan used: 28%'));
});

test('tooltip has no click-action footer in any state', () => {
  const offline = new RequestError('network', 'offline');
  const views: View[] = [
    { phase: 'ok', snapshot: credits(72.5, 25, 100) },
    { phase: 'ok', snapshot: snapshotFrom(PERCENT_BODY) },
    { phase: 'noKey' },
    { phase: 'error', error: offline, lastSnapshot: credits(72.5, 25, 100), lastUpdated: FETCHED },
    { phase: 'error', error: offline, lastSnapshot: undefined },
  ];
  for (const view of views) {
    const tooltip = tooltipMarkdown(view);
    assert.ok(!tooltip.includes('Click the status bar item'));
    assert.ok(!tooltip.includes('Copy raw response'));
    assert.ok(!tooltip.includes('command:ollamaBalance'));
  }
});

test('dashboard URL points at ollama.com', () => {
  assert.equal(DASHBOARD_URL, 'https://ollama.com/dashboard');
});

test('status-bar icon id is a valid multi-segment contributed icon', () => {
  const pkg = JSON.parse(readFileSync(resolve(__dirname, '..', 'package.json'), 'utf8')) as {
    contributes: { icons: Record<string, unknown> };
  };
  const match = /^\$\(([A-Za-z0-9-]+)\)$/.exec(ICON);
  assert.ok(match, `unexpected ICON syntax: ${ICON}`);
  const id = match[1];
  // VS Code rejects single-segment icon ids: keys need the form `component-iconname`.
  assert.match(id, /^[A-Za-z0-9]+(-[A-Za-z0-9]+)+$/);
  assert.ok(pkg.contributes.icons[id], `icon ${id} is not contributed in package.json`);
});

test('status short texts use the icon prefix and omit the product name in every state', () => {
  const offline = new RequestError('network', 'offline');
  const views: View[] = [
    { phase: 'ok', snapshot: credits(72.5, 25, 100) },
    { phase: 'ok', snapshot: snapshotFrom(PERCENT_BODY) },
    { phase: 'noKey' },
    { phase: 'error', error: offline, lastSnapshot: credits(72.5, 25, 100), lastUpdated: FETCHED },
    { phase: 'error', error: offline, lastSnapshot: undefined },
  ];
  for (const view of views) {
    const text = shortText(view).text;
    assert.ok(text.startsWith(`${ICON} `), `missing icon prefix: ${text}`);
    assert.ok(!text.includes('Ollama'), `product name present: ${text}`);
    assert.ok(!text.includes('☁'), `cloud glyph present: ${text}`);
    assert.ok(!text.includes('🔑'), `key glyph present: ${text}`);
    assert.ok(!text.includes('$(cloud)'), `cloud codicon present: ${text}`);
    assert.ok(!text.includes('$(key)'), `key codicon present: ${text}`);
  }
});
