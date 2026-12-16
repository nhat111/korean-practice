import { describe, expect, it } from 'vitest';
import { RELOAD_WINDOW_MS, shouldReload } from './reloadGuard';

describe('shouldReload', () => {
  it('reloads when no reload happened in this tab', () => {
    expect(shouldReload(null, 1_000_000)).toBe(true);
  });

  it('does not reload again right after a reload (chunk still missing: show the error)', () => {
    expect(shouldReload(1_000_000, 1_000_000 + 5_000)).toBe(false);
  });

  it('reloads again once the window has passed (a later deploy)', () => {
    expect(shouldReload(1_000_000, 1_000_000 + RELOAD_WINDOW_MS)).toBe(true);
  });

  it('reloads when the stored time is in the future (clock changed)', () => {
    expect(shouldReload(1_000_000, 900_000)).toBe(true);
  });
});
