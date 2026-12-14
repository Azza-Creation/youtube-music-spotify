import { test, expect } from '@playwright/test';

import { findActiveLine } from './active-line';

const lines = [
  { timeInMs: 1000 },
  { timeInMs: 4000 },
  { timeInMs: 4000 },
  { timeInMs: 9500 },
];

test('before the first line', () => {
  expect(findActiveLine(lines, 0)).toBe(-1);
  expect(findActiveLine(lines, 999)).toBe(-1);
});

test('exactly on a timestamp', () => {
  expect(findActiveLine(lines, 1000)).toBe(0);
  expect(findActiveLine(lines, 9500)).toBe(3);
});

test('between timestamps', () => {
  expect(findActiveLine(lines, 2500)).toBe(0);
  expect(findActiveLine(lines, 9000)).toBe(2);
});

test('after the last line', () => {
  expect(findActiveLine(lines, 600_000)).toBe(3);
});

test('empty lyrics', () => {
  expect(findActiveLine([], 1234)).toBe(-1);
});
