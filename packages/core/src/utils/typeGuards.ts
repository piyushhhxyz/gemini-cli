/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Type guards for safely narrowing loosely-typed objects.
 *
 * These replace `typeof obj['key']` patterns (banned by the
 * `no-restricted-syntax` ESLint rule) with proper TypeScript
 * type-guard functions that narrow via type predicates.
 */

/**
 * Checks whether `obj` is a non-null object that has a string-valued
 * property named `key`.
 */
export function hasStringProperty<K extends string>(
  obj: unknown,
  key: K,
): obj is Record<K, string> {
  if (typeof obj !== 'object' || obj === null || !(key in obj)) {
    return false;
  }
  // After the `in` check, TypeScript knows `key` exists on `obj`.
  // We read via Reflect.get to avoid a direct cast.
  return typeof Reflect.get(obj, key) === 'string';
}

/**
 * Checks whether `obj` is a non-null object that has a number-valued
 * property named `key`.
 */
export function hasNumberProperty<K extends string>(
  obj: unknown,
  key: K,
): obj is Record<K, number> {
  if (typeof obj !== 'object' || obj === null || !(key in obj)) {
    return false;
  }
  return typeof Reflect.get(obj, key) === 'number';
}
