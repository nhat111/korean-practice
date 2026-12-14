import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { vi } from '../i18n/vi';

type Kind = 'done' | 'empty' | 'missing';

const KO: Record<Kind, string> = {
  done: vi.status.doneKo,
  empty: vi.status.emptyKo,
  missing: vi.status.missingKo,
};

/**
 * Done, empty and not-found screens in the 코데톡 voice: a short Korean line with
 * the red typing cursor, then the Vietnamese title, text and actions.
 */
export function StatusPanel({ kind, title, children }: { kind: Kind; title?: string; children?: ReactNode }) {
  const tone = kind === 'done' ? 'done' : 'empty';
  return (
    <section className={`card status-panel status-panel--${tone} stack-sm`}>
      <p lang="ko" className="status-ko">
        {KO[kind]}
        <span className="type-cursor" aria-hidden="true" />
      </p>
      {title && <h2>{title}</h2>}
      {children}
    </section>
  );
}

/** A link or id that matches no content (renamed item, typo, old bookmark). */
export function NotFound({ to, label }: { to?: string; label?: string }) {
  return (
    <StatusPanel kind="missing">
      <p className="muted">{vi.common.notFound}</p>
      {to && label && (
        <div className="row">
          <Link to={to} className="btn">
            {label}
          </Link>
        </div>
      )}
    </StatusPanel>
  );
}
