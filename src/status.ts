'use strict';

import * as vscode from 'vscode';
import { shortText, tooltipMarkdown, View } from './render';

export type { Snapshot, View } from './render';

function backgroundColor(used: number | undefined): vscode.ThemeColor | undefined {
  if (used === undefined) return undefined;
  if (used >= 0.9) return new vscode.ThemeColor('statusBarItem.errorBackground');
  if (used >= 0.5) return new vscode.ThemeColor('statusBarItem.warningBackground');
  return undefined;
}

function tooltip(view: View): vscode.MarkdownString {
  const md = new vscode.MarkdownString(tooltipMarkdown(view), true);
  md.isTrusted = {
    enabledCommands: [
      'ollamaBalance.updateNow',
      'ollamaBalance.setApiKey',
      'ollamaBalance.copyRawResponse',
    ],
  };
  return md;
}

export class StatusBarView implements vscode.Disposable {
  private readonly item: vscode.StatusBarItem;

  constructor() {
    this.item = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
    this.item.name = 'Ollama Balance';
    this.item.command = 'ollamaBalance.menu';
  }

  showInitial(): void {
    this.render({ phase: 'noKey' });
    this.item.show();
  }

  render(view: View): void {
    const { text, used } = shortText(view);
    this.item.text = text;
    this.item.backgroundColor = backgroundColor(used);
    this.item.tooltip = tooltip(view);
    this.item.show();
  }

  dispose(): void {
    this.item.dispose();
  }
}
