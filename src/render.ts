'use strict';

// Pure rendering of a View: status-bar text and Markdown tooltip. Kept free of
// the `vscode` module so the presentation can be unit-tested directly.

import { moment, money, percent, windowLabel } from './format';
import { RequestError, RequestErrorKind } from './http';
import { QuotaSnapshot, QuotaWindow, primaryWindow, remainingUsd, usedFraction } from './quota';
import { Spend } from './spend';

/** The Ollama favicon, contributed as the `ollama` icon in package.json. */
export const ICON = '$(ollama)';

export interface Snapshot {
  quota: QuotaSnapshot;
  spend?: Spend;
}

export type View =
  | { phase: 'ok'; snapshot: Snapshot }
  | { phase: 'noKey'; lastUpdated?: Date }
  | { phase: 'error'; error: RequestError; lastSnapshot?: Snapshot; lastUpdated?: Date };

/** Marked on a value that is still shown while the API is unreachable. */
export const STALE_MARK = ' ⚠';

/**
 * Errors that mean there is nothing to show, not even a stale value: a rejected
 * key produces no reading at all, whereas a network or parsing failure produces
 * a reading that is merely old (see CONTEXT.md, "Деградировавшее состояние").
 */
export function isFatal(kind: RequestErrorKind): boolean {
  return kind === 'auth';
}

export function shortError(error: RequestError): string {
  switch (error.kind) {
    case 'auth':
      return 'bad key';
    case 'network':
      return 'offline';
    case 'rateLimit':
      return 'rate limited';
    case 'http':
      return `HTTP ${error.status ?? '?'}`;
    case 'parse':
      return 'bad data';
  }
}

/** Legacy text: used share of the primary window plus the 5-hour session share. */
export function legacyValueText(windows: readonly QuotaWindow[]): string {
  const primary = primaryWindow(windows);
  if (!primary) return '—';
  let text = percent(primary.used);
  const session = windows.find((window) => window.name === 'session');
  if (session && primary.name !== 'session') {
    text += ` (5h ${percent(session.used)})`;
  }
  return text;
}

/** Rows for the Show Details picker's legacy branch. */
export function legacyDetailsItems(
  windows: readonly QuotaWindow[],
): { label: string; detail?: string }[] {
  const primary = primaryWindow(windows);
  return windows.map((window) => ({
    label: `$(calendar) ${windowLabel(window.name)}: ${percent(window.used)} used`,
    detail: window === primary ? 'Shown in the status bar' : undefined,
  }));
}

function valueText(snapshot: Snapshot): string {
  const quota = snapshot.quota.quota;
  if (quota.kind === 'credits') {
    return `${ICON} ${money(remainingUsd(quota))}`;
  }
  return `${ICON} ${legacyValueText(quota.windows)}`;
}

export function shortText(view: View): { text: string; used?: number } {
  switch (view.phase) {
    case 'ok':
      return { text: valueText(view.snapshot), used: usedFraction(view.snapshot.quota.quota) };
    case 'noKey':
      return { text: `${ICON} no key` };
    case 'error':
      if (isFatal(view.error.kind) || !view.lastSnapshot) {
        return { text: `${ICON} ⚠ ${shortError(view.error)}` };
      }
      return {
        text: `${valueText(view.lastSnapshot)}${STALE_MARK}`,
        used: usedFraction(view.lastSnapshot.quota.quota),
      };
  }
}

export function tooltipMarkdown(view: View): string {
  let md = '**Ollama Balance**\n\n';

  switch (view.phase) {
    case 'noKey':
      md +=
        'No API key set. Create one at [ollama.com/settings/keys](https://ollama.com/settings/keys), then run `Ollama Balance: Set API Key…`.\n';
      break;

    case 'error': {
      md += `$(warning) ${view.error.message}\n`;
      if (view.lastSnapshot && !isFatal(view.error.kind)) {
        md += '\nThe value below was read before this failure.\n\n';
        md += quotaMarkdown(view.lastSnapshot);
        md += spendMarkdown(view.lastSnapshot);
      }
      md += updatedMarkdown('Last successful update:', view.lastUpdated);
      break;
    }

    case 'ok':
      md += quotaMarkdown(view.snapshot);
      md += spendMarkdown(view.snapshot);
      md += updatedMarkdown('Updated', view.snapshot.quota.fetchedAt);
      break;
  }

  md +=
    '\n\n[Update now](command:ollamaBalance.updateNow) · [Set API key…](command:ollamaBalance.setApiKey) · [Copy raw response](command:ollamaBalance.copyRawResponse)\n';
  return md;
}

function quotaMarkdown(snapshot: Snapshot): string {
  const quota = snapshot.quota.quota;

  if (quota.kind === 'credits') {
    const allowance = quota.allowanceUsd === undefined ? '' : ` of ${money(quota.allowanceUsd)}`;
    let md = `Remaining credits: **${money(remainingUsd(quota))}**\n\n`;
    md += `- Included: ${money(quota.includedUsd)}${allowance}\n`;
    if (quota.purchasedUsd > 0) {
      md += `- Purchased: ${money(quota.purchasedUsd)}\n`;
    }
    const used = usedFraction(quota);
    if (used !== undefined) {
      md += `- Plan used: ${percent(used)}\n`;
    }
    if (quota.periodEnd) {
      md += `- Resets: ${moment(quota.periodEnd)}\n`;
    }
    return md;
  }

  const primary = primaryWindow(quota.windows);
  if (!primary) {
    return 'The response carried no usage windows.\n';
  }
  let md = 'Window usage:\n\n';
  for (const window of quota.windows) {
    md += `- ${windowLabel(window.name)}: ${percent(window.used)} used\n`;
  }
  if (primary.resetsAt) {
    md += `- ${windowLabel(primary.name)} resets: ${moment(primary.resetsAt)}\n`;
  }
  return md;
}

function spendMarkdown(snapshot: Snapshot): string {
  if (!snapshot.spend) return '';
  const range = snapshot.spend.range ? ` ${snapshot.spend.range}` : '';
  return `\nSpent over the last${range}: ${money(snapshot.spend.usd)}\n`;
}

function updatedMarkdown(label: string, updated: Date | undefined): string {
  if (!updated) return '';
  return `\n\n${label} ${moment(updated)}\n`;
}
