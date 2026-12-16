import { Component, Suspense, type ReactNode } from 'react';
import { vi } from '../i18n/vi';
import { StatusPanel } from './StatusPanel';

type State = { failed: boolean };

/** Catches a page that failed to load or render, so the header and nav stay usable. */
class PageErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error(error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <StatusPanel kind="missing" title={vi.pageError.title}>
        <p className="muted">{vi.pageError.text}</p>
        <div className="row">
          <button type="button" className="btn" onClick={() => window.location.reload()}>
            {vi.update.reload}
          </button>
        </div>
      </StatusPanel>
    );
  }
}

/**
 * Wraps the routed page: a loading line while its chunk downloads, an error panel if it
 * fails. Keyed by the path in Layout, so moving to another page clears the error.
 */
export function PageBoundary({ children }: { children: ReactNode }) {
  return (
    <PageErrorBoundary>
      <Suspense fallback={<p className="muted center">{vi.common.loading}</p>}>{children}</Suspense>
    </PageErrorBoundary>
  );
}
