// Chat pieces shared by the scenario player and the welcome screen's "try one question" card.

import { vi } from '../i18n/vi';
import type { ScenarioChoice } from '../types';
import { KoreanLine } from './SpeakButton';

/** Right/wrong verdict for a picked choice, with the right answer when it was wrong. */
export function ChoiceFeedback({
  choices,
  selected,
}: {
  choices: ScenarioChoice[];
  selected: number;
}) {
  const picked = choices[selected];
  return (
    <div className="stack-sm">
      <div className={picked.correct ? 'feedback feedback--ok' : 'feedback feedback--bad'}>
        <strong>{picked.correct ? `✓ ${vi.scenarios.correct}` : `✗ ${vi.scenarios.incorrect}`}</strong>
        <p lang="ko" className="ko">
          {picked.ko}
        </p>
        <p>{picked.feedback}</p>
      </div>
      {!picked.correct &&
        choices
          .filter((c) => c.correct)
          .map((c, i) => (
            <div key={i} className="feedback feedback--ok">
              <KoreanLine text={c.ko} />
              <p>{c.feedback}</p>
            </div>
          ))}
    </div>
  );
}

/** One chat bubble: the other side (client, interviewer, colleague) or the learner. */
export function Bubble({
  who,
  partner,
  text,
  correct,
  plain,
}: {
  who: 'client' | 'you';
  /** Label for the other side (client or interviewer). */
  partner?: string;
  text: string;
  correct?: boolean;
  /** Render as plain text (no Korean speak button). */
  plain?: boolean;
}) {
  const cls = ['bubble', `bubble--${who}`];
  if (correct === false) cls.push('bubble--wrong');
  return (
    <div className={cls.join(' ')}>
      <span className="bubble-who">{who === 'client' ? (partner ?? vi.scenarios.client) : vi.scenarios.you}</span>
      {plain ? <p className="muted">{text}</p> : <KoreanLine text={text} />}
    </div>
  );
}
