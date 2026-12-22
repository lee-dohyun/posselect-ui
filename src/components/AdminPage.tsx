import { ElementType, ReactNode, useId } from 'react';

export interface AdminPageHeaderProps {
  title: string;
  /** 상위 화면으로 돌아가는 링크. 상세·편집 화면에서만 쓴다. */
  back?: { label: string; href: string };
  /** 제목 옆 상태 표시(`Tag`). */
  status?: ReactNode;
  description?: ReactNode;
  /** 이 화면의 주요 작업. primary 버튼은 하나만 둔다. */
  actions?: ReactNode;
  linkComponent?: ElementType;
}

/** 모든 관리자 화면의 첫 줄. 제목 크기와 주요 버튼 위치를 화면마다 같게 만든다. */
export function AdminPageHeader({
  title,
  back,
  status,
  description,
  actions,
  linkComponent: LinkComponent = 'a',
}: AdminPageHeaderProps) {
  return (
    <div className="admin-page-header">
      <div className="admin-page-heading">
        {back && (
          <LinkComponent className="admin-back" href={back.href}>
            <span aria-hidden="true">← </span>
            {back.label}
          </LinkComponent>
        )}
        <div className="admin-title-row">
          <h1 className="admin-title">{title}</h1>
          {status}
        </div>
        {description && <p className="admin-description">{description}</p>}
      </div>
      {actions && <div className="admin-actions">{actions}</div>}
    </div>
  );
}

export interface AdminPanelProps {
  title?: string;
  actions?: ReactNode;
  /** 표처럼 테두리까지 꽉 차야 하는 내용이면 `true`. */
  flush?: boolean;
  children: ReactNode;
  className?: string;
}

/** 흰 바탕의 구역. 관리자 화면의 표·입력·요약은 모두 이 안에 들어간다. */
export function AdminPanel({ title, actions, flush = false, children, className = '' }: AdminPanelProps) {
  const id = useId();
  return (
    <section
      className={`admin-panel ${flush ? 'admin-panel-flush' : ''} ${className}`}
      aria-labelledby={title ? id : undefined}
    >
      {(title || actions) && (
        <div className="admin-panel-head">
          {title && <h2 className="admin-panel-title" id={id}>{title}</h2>}
          {actions && <div className="admin-actions">{actions}</div>}
        </div>
      )}
      <div className="admin-panel-body">{children}</div>
    </section>
  );
}

/** 상세·편집 화면의 2단 배치. 1100px 이하에서는 `side` 가 아래로 내려간다. */
export function AdminColumns({ children, side }: { children: ReactNode; side: ReactNode }) {
  return (
    <div className="admin-columns">
      <div className="admin-stack">{children}</div>
      <div className="admin-stack">{side}</div>
    </div>
  );
}

/** 긴 입력 화면 아래에 붙어 있는 저장 줄. */
export function AdminSaveBar({ message, children }: { message?: ReactNode; children: ReactNode }) {
  return (
    <div className="admin-save-bar">
      <span role="status">{message}</span>
      <div className="admin-actions">{children}</div>
    </div>
  );
}
