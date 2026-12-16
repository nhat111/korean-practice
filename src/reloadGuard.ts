// Pure part of src/lazyPage.ts (tested without the DOM).

/** A second failure within this window after a reload is not retried. */
export const RELOAD_WINDOW_MS = 30_000;

/** Whether a failed chunk import should reload the page, given the time of the last such reload. */
export function shouldReload(lastReload: number | null, now: number): boolean {
  return lastReload === null || !(now - lastReload >= 0 && now - lastReload < RELOAD_WINDOW_MS);
}
