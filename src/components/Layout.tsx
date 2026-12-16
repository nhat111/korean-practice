import { useEffect, useRef } from 'react';
import { Link, Outlet, useLocation } from 'react-router';
import { BackendBanner } from './BackendBanner';
import { DomainMoveBanner } from './DomainMoveBanner';
import { Icon, type IconName } from './Icon';
import { PageBoundary } from './PageBoundary';
import { SiteFooter } from './SiteFooter';
import { UpdateBanner } from './UpdateBanner';
import { vi } from '../i18n/vi';
import { canonicalUrl, pageTitle } from '../seo/title';

// Five tabs; each also covers related pages (`also`) so the right tab stays
// highlighted. Pages without a tab (grammar, emails…) are reached from Home or a tab page.
const NAV: { to: string; label: string; icon: IconName; also: string[] }[] = [
  { to: '/', label: vi.nav.home, icon: 'home', also: ['/daily', '/find'] },
  { to: '/speaking', label: vi.nav.speaking, icon: 'mic', also: ['/hangul', '/basics', '/shadowing', '/patterns', '/listening', '/interpret', '/passive'] },
  { to: '/scenarios', label: vi.nav.scenarios, icon: 'chat', also: ['/custom', '/emails', '/messages', '/typing', '/ai-roleplay'] },
  { to: '/flashcards', label: vi.nav.flashcards, icon: 'cards', also: ['/grammar'] },
  { to: '/progress', label: vi.nav.progress, icon: 'chart', also: ['/weak'] },
];

function isUnder(pathname: string, base: string): boolean {
  return pathname === base || pathname.startsWith(`${base}/`);
}

// Hub and list pages use the full width on desktop; practice pages keep a readable column.
const WIDE_PAGES = ['/', '/speaking', '/scenarios', '/grammar', '/emails', '/custom', '/progress'];

// Pages that open with a back link render their kicker themselves, between that link and the title.
const KICKER_IN_PAGE = ['/weak', '/speaking/free'];

/** The small "// 쉐도잉" line above a top-level page title (vi.kickers); nothing for other paths. */
export function PageKicker({ path }: { path: string }) {
  const kicker = vi.kickers[path];
  if (!kicker) return null;
  return (
    <p className="page-kicker" lang="ko">
      {kicker}
    </p>
  );
}

export function Layout() {
  // .main is the scroll container, so reset it when the route changes (or show the #id the link points at).
  const mainRef = useRef<HTMLElement>(null);
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (target) target.scrollIntoView({ block: 'start' });
    else mainRef.current?.scrollTo(0, 0);
  }, [pathname, hash]);
  useEffect(() => {
    document.title = pageTitle(pathname, vi.seo);
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonicalUrl(__SITE_URL__, pathname));
  }, [pathname]);

  const wide = WIDE_PAGES.includes(pathname);

  return (
    <div className="app">
      <header className="topbar">
        <Link to="/" className="brand" aria-label={vi.appName}>
          <span className="brand-text" aria-hidden="true">
            <span className="brand-name" lang="ko">
              {vi.appNameKo.slice(0, -1)}
              <span className="brand-accent">{vi.appNameKo.slice(-1)}</span>
              <span className="type-cursor" />
            </span>
            <span className="brand-latin mono">{vi.appName.toLowerCase()}</span>
          </span>
        </Link>
        <Link to="/settings" className="icon-btn topbar-settings" aria-label={vi.backend.settingsLink} title={vi.backend.settingsLink}>
          <Icon name="settings" size={22} />
        </Link>
      </header>
      <DomainMoveBanner />
      <UpdateBanner />
      <BackendBanner />
      <main className="main" ref={mainRef}>
        <div className={wide ? 'main-inner main-inner--wide' : 'main-inner'}>
          {!KICKER_IN_PAGE.includes(pathname) && <PageKicker path={pathname} />}
          <PageBoundary key={pathname}>
            <Outlet />
          </PageBoundary>
          {wide && <SiteFooter />}
        </div>
      </main>
      <nav className="bottom-nav" aria-label="Điều hướng chính">
        {NAV.map((item) => {
          const active =
            (item.to === '/' ? pathname === '/' : isUnder(pathname, item.to)) ||
            item.also.some((p) => isUnder(pathname, p));
          return (
            <Link
              key={item.to}
              to={item.to}
              className={active ? 'nav-item active' : 'nav-item'}
              aria-current={active ? 'page' : undefined}
            >
              <span className="nav-icon">
                <Icon name={item.icon} size={22} />
              </span>
              <span className="nav-label">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
