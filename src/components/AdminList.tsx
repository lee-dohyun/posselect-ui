import { ElementType, ReactNode } from 'react';

export interface AdminViewTab {
  label: string;
  href: string;
  /** 건수를 모르면 비운다. 조회 실패를 0 으로 바꾸지 않는다. */
  count?: number;
}

export interface AdminViewTabsProps {
  tabs: AdminViewTab[];
  currentHref: string;
  label?: string;
  linkComponent?: ElementType;
}

/** 자주 보는 조건을 한 번에 여는 탭. 조건은 주소에 담기므로 링크다. */
export function AdminViewTabs({
  tabs,
  currentHref,
  label = '상태별 보기',
  linkComponent: LinkComponent = 'a',
}: AdminViewTabsProps) {
  return (
    <nav className="admin-tabs" aria-label={label}>
      {tabs.map((tab) => (
        <LinkComponent
          key={tab.href}
          href={tab.href}
          className="admin-tab"
          aria-current={tab.href === currentHref ? 'page' : undefined}
        >
          {tab.label}
          {tab.count !== undefined && <span className="admin-tab-count">{tab.count.toLocaleString('ko-KR')}</span>}
        </LinkComponent>
      ))}
    </nav>
  );
}

export interface AdminBulkBarProps {
  count: number;
  onClear: () => void;
  /** 선택한 항목에 할 수 있는 작업 버튼. */
  children: ReactNode;
}

/** 표에서 항목을 고른 동안만 나타나는 작업 줄. */
export function AdminBulkBar({ count, onClear, children }: AdminBulkBarProps) {
  if (count === 0) return null;
  return (
    <div className="admin-bulk" role="region" aria-label="선택한 항목 작업">
      <strong role="status">{count.toLocaleString('ko-KR')}건 선택</strong>
      <div className="admin-actions">{children}</div>
      <button type="button" className="btn btn-ghost" onClick={onClear}>선택 해제</button>
    </div>
  );
}

export interface AdminWorkItem {
  id: string;
  label: string;
  description: string;
  href: string;
  /** `null` 은 조회 실패다. 0건과 다르게 표시한다. */
  count: number | null;
}

export interface AdminWorkQueueProps {
  items: AdminWorkItem[];
  linkComponent?: ElementType;
}

/**
 * 운영 홈의 처리할 일. 대기 건이 있는 업무를 위에 크게 두고, 0건인 업무는 한 줄로 접는다.
 * 조회에 실패한 업무는 0건으로 접지 않고 그대로 드러낸다.
 */
export function AdminWorkQueue({ items, linkComponent: LinkComponent = 'a' }: AdminWorkQueueProps) {
  const waiting = [...items.filter((i) => i.count), ...items.filter((i) => i.count === null)];
  const clear = items.filter((i) => i.count === 0);
  return (
    <div className="admin-queue">
      {waiting.length === 0 && <p className="admin-queue-done">지금 처리할 일이 없습니다.</p>}
      {waiting.length > 0 && (
        <ul className="admin-queue-list">
          {waiting.map((item) => (
            <li key={item.id}>
              <LinkComponent className="admin-queue-item" href={item.href}>
                <span className="admin-queue-text">
                  <span className="admin-queue-label">{item.label}</span>
                  <span className="admin-queue-desc">{item.description}</span>
                </span>
                {item.count === null ? (
                  <span className="admin-queue-error">조회 실패</span>
                ) : (
                  <span className="admin-queue-count">{item.count.toLocaleString('ko-KR')}<small>건</small></span>
                )}
                <span className="admin-queue-arrow" aria-hidden="true">→</span>
              </LinkComponent>
            </li>
          ))}
        </ul>
      )}
      {clear.length > 0 && (
        <p className="admin-queue-clear">
          <span>대기 없음</span>
          {clear.map((item) => (
            <LinkComponent key={item.id} href={item.href}>{item.label}</LinkComponent>
          ))}
        </p>
      )}
    </div>
  );
}
