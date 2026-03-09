/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { CommandContext } from '../commands/types.js';
import type { ExtensionUpdateAction } from '../state/extensions.js';
import type { HistoryItemAbout } from '../types.js';
import { getDisplayString } from '@google/gemini-cli-core';

/**
 * The about item shape as received by addItem (no `id` field).
 */
type AboutItemWithoutId = Omit<HistoryItemAbout, 'id'>;

/**
 * Type guard: narrows an addItem payload to an about item.
 * Omit<HistoryItem, 'id'> doesn't narrow on its discriminant (see types.ts),
 * so we need an explicit guard.
 */
function isAboutItem(item: { type: string }): item is AboutItemWithoutId {
  return item.type === 'about';
}

/**
 * Formats a key-value pair as a fixed-width console line.
 */
function formatRow(key: string, value: string): string {
  return `  ${key.padEnd(20)}${value}`;
}

/**
 * Renders about information to stdout as plain text.
 */
function renderAboutItem(item: AboutItemWithoutId): void {
  const lines: string[] = ['About Gemini CLI', ''];
  lines.push(formatRow('CLI Version', item.cliVersion));
  lines.push(formatRow('Model', getDisplayString(item.modelVersion)));
  lines.push(formatRow('Sandbox', item.sandboxEnv));
  lines.push(formatRow('OS', item.osVersion));
  if (item.selectedAuthType) {
    lines.push(formatRow('Auth Method', item.selectedAuthType));
  }
  if (item.gcpProject) {
    lines.push(formatRow('GCP Project', item.gcpProject));
  }
  if (item.ideClient) {
    lines.push(formatRow('IDE Client', item.ideClient));
  }
  if (item.userEmail) {
    lines.push(formatRow('User Email', item.userEmail));
  }
  if (item.tier) {
    lines.push(formatRow('Tier', item.tier));
  }
  process.stdout.write(lines.join('\n') + '\n');
}

/**
 * Creates a UI context object with no-op functions.
 * Useful for non-interactive environments where UI operations
 * are not applicable.
 */
export function createNonInteractiveUI(): CommandContext['ui'] {
  return {
    addItem: (item, _timestamp) => {
      if ('text' in item && item.text) {
        if (item.type === 'error') {
          process.stderr.write(`Error: ${item.text}\n`);
        } else if (item.type === 'warning') {
          process.stderr.write(`Warning: ${item.text}\n`);
        } else if (item.type === 'info') {
          process.stdout.write(`${item.text}\n`);
        }
      } else if (isAboutItem(item)) {
        renderAboutItem(item);
      }
      return 0;
    },
    clear: () => {},
    setDebugMessage: (_message) => {},
    loadHistory: (_newHistory) => {},
    pendingItem: null,
    setPendingItem: (_item) => {},
    toggleCorgiMode: () => {},
    toggleDebugProfiler: () => {},
    toggleVimEnabled: async () => false,
    reloadCommands: () => {},
    openAgentConfigDialog: () => {},
    extensionsUpdateState: new Map(),
    dispatchExtensionStateUpdate: (_action: ExtensionUpdateAction) => {},
    addConfirmUpdateExtensionRequest: (_request) => {},
    setConfirmationRequest: (_request) => {},
    removeComponent: () => {},
    toggleBackgroundShell: () => {},
    toggleShortcutsHelp: () => {},
  };
}
