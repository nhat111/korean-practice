import { Link } from 'react-router';
import { Icon } from './Icon';
import { vi } from '../i18n/vi';
import { YOUTUBE_HANDLE, YOUTUBE_URL } from '../practice/social';

/** Optional feedback form (e.g. a Google Form), set at build time; hidden when unset. */
const FEEDBACK_URL = typeof import.meta.env.VITE_FEEDBACK_URL === 'string' ? import.meta.env.VITE_FEEDBACK_URL : '';

/** Year for the copyright line, read once when the app loads. */
const YEAR = new Date().getFullYear();

/**
 * Footer of the hub pages: a short "about" (what the app is, that data stays on the device),
 * links to the full about/privacy page and settings, and the YouTube channel.
 */
export function SiteFooter() {
  const f = vi.footer;
  return (
    <footer className="site-footer">
      <div className="site-footer-grid">
        <section className="site-footer-about stack-xs" aria-label={f.aboutTitle}>
          <p className="site-footer-brand" lang="ko">
            {vi.appNameKo.slice(0, -1)}
            <span className="brand-accent">{vi.appNameKo.slice(-1)}</span>
            <span className="type-cursor" aria-hidden="true" />
          </p>
          <p className="muted small">{f.about}</p>
          <p className="muted small">{f.privacy}</p>
        </section>

        <nav className="site-footer-links" aria-label={f.linksTitle}>
          <h2 className="site-footer-title">{f.linksTitle}</h2>
          <Link to="/about">{vi.about.link}</Link>
          <Link to="/settings">{f.settings}</Link>
          {FEEDBACK_URL && (
            <a href={FEEDBACK_URL} target="_blank" rel="noreferrer">
              {vi.growth.feedback}
            </a>
          )}
        </nav>

        <section className="site-footer-video stack-xs" aria-label={f.videoTitle}>
          <h2 className="site-footer-title">{f.videoTitle}</h2>
          <p className="muted small">{f.video}</p>
          <a href={YOUTUBE_URL} target="_blank" rel="noreferrer" className="youtube-btn">
            <Icon name="youtube" size={22} />
            <span>
              <strong>YouTube</strong>
              <span className="mono small">{YOUTUBE_HANDLE}</span>
            </span>
          </a>
        </section>
      </div>
      <p className="site-footer-bottom mono">
        © {YEAR} {vi.appName} · {f.bottom}
      </p>
    </footer>
  );
}
