import { lazy, type ComponentType } from 'react';
import { shouldReload } from './reloadGuard';

// Pages other than Home are split into their own chunks and loaded on first visit.
//
// A tab opened before a deploy still runs the old main chunk, which imports page chunks
// by their old hashed names; the new deployment no longer serves them, so the import fails.
// The fix is one full reload (it fetches the new index.html and chunks). The time of that
// reload is kept in sessionStorage so a chunk that keeps failing (offline, no service
// worker copy) shows the error screen instead of reloading in a loop.

const RELOAD_KEY = 'kp:chunk-reload';
function readLastReload(): number | null {
  try {
    const raw = sessionStorage.getItem(RELOAD_KEY);
    const n = raw === null ? NaN : Number(raw);
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}

function markReload(now: number): boolean {
  try {
    sessionStorage.setItem(RELOAD_KEY, String(now));
    return true;
  } catch {
    // Without sessionStorage a reload could loop: show the error screen instead.
    return false;
  }
}

/** `lazy()` for a named export, with one reload when the chunk is gone after a deploy. */
export function lazyPage<K extends string, M extends Record<K, ComponentType>>(load: () => Promise<M>, name: K) {
  return lazy(async () => {
    try {
      const mod = await load();
      return { default: mod[name] };
    } catch (err) {
      const now = Date.now();
      if (shouldReload(readLastReload(), now) && markReload(now)) {
        window.location.reload();
        // Keep Suspense showing the loading line until the reload replaces the page.
        return new Promise<never>(() => {});
      }
      throw err;
    }
  });
}
