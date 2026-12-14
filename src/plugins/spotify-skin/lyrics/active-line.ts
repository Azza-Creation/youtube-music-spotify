/**
 * Returns the index of the lyric line that should be highlighted at `timeMs`:
 * the last line whose start time is <= timeMs. Returns -1 before the first
 * line. `lines` must be sorted by `timeInMs` (LRC parser output is sorted).
 *
 * Binary search, so it is cheap enough to call on every animation frame.
 */
export const findActiveLine = (
  lines: readonly { timeInMs: number }[],
  timeMs: number,
): number => {
  let lo = 0;
  let hi = lines.length - 1;
  let result = -1;

  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    if (lines[mid].timeInMs <= timeMs) {
      result = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }

  return result;
};
