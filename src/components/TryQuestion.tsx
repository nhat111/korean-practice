import { useState } from 'react';
import { Link } from 'react-router';
import { trackEvent } from '../analytics';
import { useContent } from '../data/content';
import { vi } from '../i18n/vi';
import { scenarioPartner, tryTurns, type TryTurn } from '../practice/scenarioPlay';
import { todayKey } from '../srs/sm2';
import { Bubble, ChoiceFeedback } from './ScenarioChat';

const COUNT = 8;

/** Welcome screen: answer one real scenario turn before choosing a role. Nothing is saved. */
export function TryQuestion() {
  const state = useContent('scenarios');
  if (state.status !== 'ready') return null;
  const turns = tryTurns(state.items, todayKey(), COUNT);
  if (turns.length === 0) return null;
  return <TryCard turns={turns} />;
}

function TryCard({ turns }: { turns: TryTurn[] }) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const { scenario, turn } = turns[index % turns.length];
  const t = scenario.turns[turn];

  function pick(i: number) {
    setPicked(i);
    trackEvent('try_question', { correct: t.choices[i].correct });
  }

  function another() {
    setIndex((i) => i + 1);
    setPicked(null);
  }

  return (
    <section className="card stack-sm try-question" aria-labelledby="try-title">
      <h2 id="try-title">{vi.welcome.tryTitle}</h2>
      <p className="muted small">{scenario.description}</p>
      <Bubble who="client" text={t.client} partner={scenarioPartner(scenario, vi.scenarios)} />
      {picked === null ? (
        <div className="choices">
          {t.choices.map((c, i) => (
            <button key={i} type="button" className="choice" lang="ko" onClick={() => pick(i)}>
              {c.ko}
            </button>
          ))}
        </div>
      ) : (
        <ChoiceFeedback choices={t.choices} selected={picked} />
      )}
      <div className="row">
        {picked !== null && (
          <Link
            to={`/scenarios/${encodeURIComponent(scenario.id)}${turn > 0 ? `?turn=${turn + 1}` : ''}`}
            className="btn btn--ghost"
          >
            {vi.welcome.tryMore}
          </Link>
        )}
        <button type="button" className="link-btn" onClick={another}>
          {vi.welcome.tryAnother}
        </button>
      </div>
    </section>
  );
}
