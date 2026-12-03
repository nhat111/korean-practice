// Small pure helpers for playing a scenario, shared by the player and the static pages (src/seo/pages.ts).

import type { Scenario } from '../types';
import { itemsOfDay } from './today';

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

/** Categories the welcome screen's "try one question" draws from, easiest first: everyday office talk, then interviews. */
export const TRY_CATEGORIES: readonly string[] = ['basic', 'daily-life', 'interview'];
const TRY_EASY: readonly string[] = ['basic', 'daily-life'];

export interface TryTurn {
  scenario: Scenario;
  turn: number;
}

/**
 * Turns for the "try one question" card on the welcome screen: one per scenario from `TRY_CATEGORIES`, with a short
 * client line (≤ `maxLen` characters) and at least two choices. Easy (basic, daily-life) turns come first; the order
 * within each group is fixed for the day.
 */
export function tryTurns(scenarios: readonly Scenario[], today: string, count: number, maxLen = 45): TryTurn[] {
  const pool = scenarios.flatMap((scenario) => {
    if (!TRY_CATEGORIES.includes(scenario.category)) return [];
    const turn = scenario.turns.findIndex((t) => t.client.length <= maxLen && t.choices.length >= 2);
    return turn < 0 ? [] : [{ scenario, turn }];
  });
  const easy = pool.filter((x) => TRY_EASY.includes(x.scenario.category));
  const rest = pool.filter((x) => !TRY_EASY.includes(x.scenario.category));
  return [...itemsOfDay(easy, today, easy.length), ...itemsOfDay(rest, today, rest.length)].slice(0, count);
}
