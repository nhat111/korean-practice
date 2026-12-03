import { describe, expect, it } from 'vitest';
import type { Scenario } from '../types';
import { readFileSync } from 'node:fs';
import { scenarioPartner, startTurnFrom, TRY_CATEGORIES, tryTurns } from './scenarioPlay';

describe('startTurnFrom', () => {
  it('reads a 1-based turn', () => {
    expect(startTurnFrom('2', 3)).toBe(1);
    expect(startTurnFrom('3', 3)).toBe(2);
  });

  it('falls back to the first turn', () => {
    expect(startTurnFrom(null, 3)).toBe(0);
    expect(startTurnFrom('1', 3)).toBe(0);
    expect(startTurnFrom('4', 3)).toBe(0);
    expect(startTurnFrom('0', 3)).toBe(0);
    expect(startTurnFrom('-1', 3)).toBe(0);
    expect(startTurnFrom('abc', 3)).toBe(0);
    expect(startTurnFrom('1.5', 3)).toBe(0);
  });
});

describe('scenarioPartner', () => {
  const t = { client: 'Khách hàng', interviewer: 'Người phỏng vấn' };
  const base = { id: 'x', title: '', titleKo: '', description: '', tags: [], turns: [] } satisfies Omit<Scenario, 'category'>;

  it('uses the scenario partner when set', () => {
    expect(scenarioPartner({ ...base, category: 'basic', partner: 'Đồng nghiệp' }, t)).toBe('Đồng nghiệp');
  });

  it('defaults to interviewer or client by category', () => {
    expect(scenarioPartner({ ...base, category: 'interview' }, t)).toBe('Người phỏng vấn');
    expect(scenarioPartner({ ...base, category: 'pm' }, t)).toBe('Khách hàng');
  });
});

describe('tryTurns', () => {
  const scenarios = (JSON.parse(readFileSync('public/data/scenarios.json', 'utf8')) as { items: Scenario[] }).items;

  it('picks short turns from everyday categories, fixed for the day', () => {
    const list = tryTurns(scenarios, '2026-12-03', 8);
    expect(list).toHaveLength(8);
    for (const { scenario, turn } of list) {
      expect(TRY_CATEGORIES).toContain(scenario.category);
      expect(scenario.turns[turn].client.length).toBeLessThanOrEqual(45);
      expect(scenario.turns[turn].choices.filter((c) => c.correct)).toHaveLength(1);
    }
    expect(new Set(list.map((x) => x.scenario.id)).size).toBe(8);
    expect(tryTurns(scenarios, '2026-12-03', 8)).toEqual(list);
    expect(['basic', 'daily-life']).toContain(list[0].scenario.category);
  });

  it('returns nothing without content', () => {
    expect(tryTurns([], '2026-12-03', 5)).toEqual([]);
  });
});
