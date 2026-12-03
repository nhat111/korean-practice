import { describe, expect, it } from 'vitest';
import type { Scenario } from '../types';
import { scenarioPartner, startTurnFrom } from './scenarioPlay';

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
