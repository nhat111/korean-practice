// Small pure helpers for playing a scenario, shared by the player and the static pages (src/seo/pages.ts).

import type { Scenario } from '../types';

/** Who speaks to the learner: `partner` when set, else the interviewer (interview) or the client. */
export function scenarioPartner(s: Scenario, t: { client: string; interviewer: string }): string {
  return s.partner ?? (s.category === 'interview' ? t.interviewer : t.client);
}

/**
 * Deep link at a given turn (/scenarios/<id>?turn=2), used by the short videos ("Phần 2/3") and the static
 * pages: the 0-based turn to start at from the 1-based `?turn=` value; invalid or out of range → 0.
 */
export function startTurnFrom(param: string | null, total: number): number {
  if (param === null || !/^\d+$/.test(param.trim())) return 0;
  const n = Number(param) - 1;
  return n >= 1 && n < total ? n : 0;
}
