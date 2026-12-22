import { ElementType, ReactNode, useEffect, useRef, useState } from 'react';

export interface AdminNavItem {
  label: string;
  href: string;
  /** Inline SVG (Lucide, `strokeWidth={1.5}`). 메뉴를 접으면 아이콘만 남으므로 필수다. */
  icon: ReactNode;
  /** 처리를 기다리는 건수. 0 이거나 없으면 표시하지 않는다. */
  count?: number;
  /** `true` 면 하위 경로에서는 현재 메뉴로 보지 않는다(`/admin` 같은 공통 루트용). */
  exact?: boolean;
}

export interface AdminNavSection {
  /** 업무 묶음 이름. 비우면 제목 없이 항목만 보인다. */
  title?: string;
  items: AdminNavItem[];
}

export interface AdminShellProps {
  brand: ReactNode;
  sections: AdminNavSection[];
  /** 현재 화면 경로. 가장 구체적으로 일치하는 메뉴 하나만 현재 메뉴가 된다. */
  currentPath: string;
  /** 상단바 오른쪽(이름·역할·로그아웃 등). */
  account?: ReactNode;
  /** 주면 상단바에 빠른 이동 버튼이 생기고 Ctrl/⌘+K 로도 호출된다. */
  onOpenSearch?: () => void;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Next.js `Link` 처럼 `href` 를 받는 링크 컴포넌트. */
  linkComponent?: ElementType;
  children: ReactNode;
}

/** 경로에 해당하는 메뉴의 href. 이름만 비슷한 경로가 걸리지 않게 `/` 경계까지 본다. */
export function activeAdminHref(sections: AdminNavSection[], path: string): string | undefined {
  return sections
    .flatMap((s) => s.items)
    .filter((i) => path === i.href || (!i.exact && path.startsWith(`${i.href}/`)))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
}

/**
 * 관리자 화면 틀 — 왼쪽 메뉴 + 상단바 + 본문. 폭이 768px 이하면 메뉴가 서랍으로 바뀐다.
 * 권한에 따른 메뉴 거르기는 소비 앱의 몫이다(여기서는 받은 것만 그린다).
 */
export function AdminShell({
  brand,
  sections,
  currentPath,
  account,
  onOpenSearch,
  defaultCollapsed = false,
  onCollapsedChange,
  linkComponent: LinkComponent = 'a',
  children,
}: AdminShellProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const openerRef = useRef<HTMLButtonElement>(null);
  const closerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef(onOpenSearch);
  useEffect(() => {
    searchRef.current = onOpenSearch;
  });
  const current = activeAdminHref(sections, currentPath);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && searchRef.current) {
        e.preventDefault();
        searchRef.current();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const opener = openerRef.current;
    closerRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      opener?.focus();
    };
  }, [drawerOpen]);

  const toggleCollapsed = () => {
    setCollapsed(!collapsed);
    onCollapsedChange?.(!collapsed);
  };

  return (
    <div className={`admin-shell ${collapsed ? 'admin-shell-collapsed' : ''} ${drawerOpen ? 'admin-shell-open' : ''}`}>
      <a className="admin-skip" href="#admin-main">본문으로 건너뛰기</a>
      <div className="admin-sidebar">
        <div className="admin-brand">
          <span className="admin-brand-name">{brand}</span>
          <button
            type="button"
            className="admin-icon-btn admin-collapse"
            aria-label={collapsed ? '메뉴 펼치기' : '메뉴 접기'}
            aria-expanded={!collapsed}
            onClick={toggleCollapsed}
          >
            <PanelIcon />
          </button>
          <button
            ref={closerRef}
            type="button"
            className="admin-icon-btn admin-drawer-close"
            aria-label="메뉴 닫기"
            onClick={() => setDrawerOpen(false)}
          >
            <CloseIcon />
          </button>
        </div>
        <nav className="admin-nav" aria-label="관리자 메뉴">
          {sections.map((section, i) => (
            <div className="admin-nav-section" key={section.title ?? i}>
              {section.title && <div className="admin-nav-title">{section.title}</div>}
              <ul>
                {section.items.map((item) => (
                  <li key={item.href}>
                    <LinkComponent
                      href={item.href}
                      className="admin-nav-item"
                      aria-current={item.href === current ? 'page' : undefined}
                      title={collapsed ? item.label : undefined}
                      onClick={() => setDrawerOpen(false)}
                    >
                      {item.icon}
                      <span className="admin-nav-label">{item.label}</span>
                      {!!item.count && (
                        <span className="admin-nav-count">
                          <span className="admin-sr">대기 </span>
                          {item.count > 99 ? '99+' : item.count}
                          <span className="admin-sr">건</span>
                        </span>
                      )}
                    </LinkComponent>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="admin-scrim" onClick={() => setDrawerOpen(false)} />
      {/* 서랍이 열린 동안 뒤 화면으로 Tab 이 빠지지 않게 한다. */}
      <div className="admin-body" inert={drawerOpen || undefined}>
        <header className="admin-topbar">
          <button
            ref={openerRef}
            type="button"
            className="admin-icon-btn admin-drawer-open"
            aria-label="메뉴 열기"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen(true)}
          >
            <MenuIcon />
          </button>
          {onOpenSearch && (
            <button type="button" className="admin-search" aria-keyshortcuts="Control+K Meta+K" onClick={onOpenSearch}>
              <SearchIcon />
              <span className="admin-search-text">메뉴·주문 찾기</span>
              <kbd>Ctrl K</kbd>
            </button>
          )}
          <div className="admin-account">{account}</div>
        </header>
        <main id="admin-main" className="admin-main" tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
  );
}

const svg = {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const;

function PanelIcon() {
  return <svg {...svg}><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M9 3v18" /></svg>;
}
function CloseIcon() {
  return <svg {...svg}><path d="M18 6 6 18M6 6l12 12" /></svg>;
}
function MenuIcon() {
  return <svg {...svg}><path d="M4 6h16M4 12h16M4 18h16" /></svg>;
}
function SearchIcon() {
  return <svg {...svg}><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>;
}
