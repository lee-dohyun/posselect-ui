import { KeyboardEvent, useEffect, useId, useRef, useState } from 'react';
import { Dialog } from './Dialog';
import type { AdminNavSection } from './AdminShell';

export interface AdminSearchTarget {
  /** 예: `주문` → "주문에서 ‘1024’ 찾기" */
  label: string;
  href: (query: string) => string;
}

export interface AdminCommandMenuProps {
  /** `AdminShell` 에 준 것과 같은 메뉴. 권한으로 걸러진 뒤의 목록을 넘긴다. */
  sections: AdminNavSection[];
  /** 검색어를 받을 수 있는 목록 화면. */
  searchTargets?: AdminSearchTarget[];
  onSelect: (href: string) => void;
  onClose: () => void;
}

interface Option {
  href: string;
  label: string;
  hint?: string;
}

/** 검색어로 메뉴를 거르고, 검색어가 있으면 목록 화면 검색을 뒤에 붙인다. */
export function adminCommandOptions(
  sections: AdminNavSection[],
  searchTargets: AdminSearchTarget[],
  query: string,
): Option[] {
  const q = query.trim();
  const needle = q.replace(/\s/g, '').toLowerCase();
  const menus = sections.flatMap((s) =>
    s.items
      .filter((i) => `${s.title ?? ''}${i.label}`.replace(/\s/g, '').toLowerCase().includes(needle))
      .map((i) => ({ href: i.href, label: i.label, hint: s.title })),
  );
  if (!q) return menus;
  return [...menus, ...searchTargets.map((t) => ({ href: t.href(q), label: `${t.label}에서 ‘${q}’ 찾기` }))];
}

/** 빠른 이동 창(Ctrl/⌘+K). 열려 있을 때만 렌더링한다 — 초점 가두기와 Esc 는 `Dialog` 가 맡는다. */
export function AdminCommandMenu({ sections, searchTargets = [], onSelect, onClose }: AdminCommandMenuProps) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const listId = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const options = adminCommandOptions(sections, searchTargets, query);

  useEffect(() => {
    listRef.current?.children[active]?.scrollIntoView?.({ block: 'nearest' });
  }, [active]);

  const onKeyDown = (e: KeyboardEvent) => {
    // 한글 조합 중의 Enter 는 글자 확정이지 선택이 아니다.
    if (e.nativeEvent.isComposing || options.length === 0) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setActive((active + step + options.length) % options.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      onSelect(options[active].href);
    }
  };

  return (
    <Dialog title="빠른 이동" onClose={onClose} maxWidth={560}>
      <input
        className="input"
        type="text"
        role="combobox"
        aria-label="메뉴 이름 또는 검색어"
        aria-expanded={options.length > 0}
        aria-controls={listId}
        aria-activedescendant={options.length > 0 ? `${listId}-${active}` : undefined}
        aria-autocomplete="list"
        autoComplete="off"
        placeholder="메뉴 이름, 주문번호, 이름"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
        }}
        onKeyDown={onKeyDown}
      />
      <ul ref={listRef} id={listId} className="admin-command-list" role="listbox" aria-label="이동할 곳">
        {options.map((o, i) => (
          <li
            key={o.href}
            id={`${listId}-${i}`}
            role="option"
            aria-selected={i === active}
            className="admin-command-option"
            onMouseEnter={() => setActive(i)}
            onClick={() => onSelect(o.href)}
          >
            <span>{o.label}</span>
            {o.hint && <span className="admin-command-hint">{o.hint}</span>}
          </li>
        ))}
      </ul>
      {options.length === 0 && <p className="admin-command-empty">맞는 메뉴가 없습니다.</p>}
    </Dialog>
  );
}
