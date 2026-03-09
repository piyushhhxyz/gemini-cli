/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  type MockInstance,
} from 'vitest';
import { createNonInteractiveUI } from './nonInteractiveUi.js';
import type { HistoryItemAbout } from '../types.js';

vi.mock('@google/gemini-cli-core', async (importOriginal) => {
  const original =
    await importOriginal<typeof import('@google/gemini-cli-core')>();
  return {
    ...original,
    getDisplayString: (model: string) => model,
  };
});

describe('createNonInteractiveUI', () => {
  let stdoutSpy: MockInstance;
  let stderrSpy: MockInstance;

  beforeEach(() => {
    stdoutSpy = vi
      .spyOn(process.stdout, 'write')
      .mockImplementation(() => true);
    stderrSpy = vi
      .spyOn(process.stderr, 'write')
      .mockImplementation(() => true);
  });

  const getStdout = () => stdoutSpy.mock.calls.map((c) => c[0]).join('');
  const getStderr = () => stderrSpy.mock.calls.map((c) => c[0]).join('');

  it('should render error items to stderr', () => {
    const ui = createNonInteractiveUI();
    ui.addItem({ type: 'error', text: 'something went wrong' }, Date.now());
    expect(getStderr()).toContain('Error: something went wrong');
  });

  it('should render warning items to stderr', () => {
    const ui = createNonInteractiveUI();
    ui.addItem({ type: 'warning', text: 'heads up' }, Date.now());
    expect(getStderr()).toContain('Warning: heads up');
  });

  it('should render info items to stdout', () => {
    const ui = createNonInteractiveUI();
    ui.addItem({ type: 'info', text: 'some info' }, Date.now());
    expect(getStdout()).toContain('some info');
  });

  it('should render about items to stdout with all fields', () => {
    const ui = createNonInteractiveUI();
    const aboutItem: Omit<HistoryItemAbout, 'id'> = {
      type: 'about',
      cliVersion: '1.0.0',
      osVersion: 'linux',
      sandboxEnv: 'none',
      modelVersion: 'gemini-2.0-flash',
      selectedAuthType: 'api-key',
      gcpProject: 'my-project',
      ideClient: 'vscode',
      userEmail: 'user@example.com',
      tier: 'free',
    };
    ui.addItem(aboutItem, Date.now());

    const output = getStdout();
    expect(output).toContain('About Gemini CLI');
    expect(output).toContain('CLI Version');
    expect(output).toContain('1.0.0');
    expect(output).toContain('Model');
    expect(output).toContain('gemini-2.0-flash');
    expect(output).toContain('Sandbox');
    expect(output).toContain('none');
    expect(output).toContain('OS');
    expect(output).toContain('linux');
    expect(output).toContain('Auth Method');
    expect(output).toContain('api-key');
    expect(output).toContain('GCP Project');
    expect(output).toContain('my-project');
    expect(output).toContain('IDE Client');
    expect(output).toContain('vscode');
    expect(output).toContain('User Email');
    expect(output).toContain('user@example.com');
    expect(output).toContain('Tier');
    expect(output).toContain('free');
  });

  it('should omit optional about fields when not provided', () => {
    const ui = createNonInteractiveUI();
    const aboutItem: Omit<HistoryItemAbout, 'id'> = {
      type: 'about',
      cliVersion: '1.0.0',
      osVersion: 'darwin',
      sandboxEnv: 'no sandbox',
      modelVersion: 'gemini-2.0-flash',
      selectedAuthType: '',
      gcpProject: '',
      ideClient: '',
    };
    ui.addItem(aboutItem, Date.now());

    const output = getStdout();
    expect(output).toContain('About Gemini CLI');
    expect(output).toContain('1.0.0');
    expect(output).not.toContain('Auth Method');
    expect(output).not.toContain('GCP Project');
    expect(output).not.toContain('IDE Client');
    expect(output).not.toContain('User Email');
    expect(output).not.toContain('Tier');
  });

  it('should silently handle items with no text and no special type', () => {
    const ui = createNonInteractiveUI();
    // An item type that has no text and is not 'about' should not crash
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- testing unknown item types
    ui.addItem({ type: 'quit' } as any, Date.now());
    expect(getStdout()).toBe('');
    expect(getStderr()).toBe('');
  });
});
