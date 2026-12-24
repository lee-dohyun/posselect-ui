import { afterEach, describe, it, expect, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { AdminShell, activeAdminHref, type AdminNavSection } from './AdminShell';
import { AdminCommandMenu, adminCommandOptions } from './AdminCommandMenu';
import { AdminBulkBar, AdminViewTabs, AdminWorkQueue } from './AdminList';

const sections: AdminNavSection[] = [
  { items: [{ label: '운영 홈', href: '/admin', icon: <svg />, exact: true }] },
  {
    title: '주문',
    items: [
      { label: '주문 관리', href: '/admin/orders', icon: <svg />, count: 4 },
      { label: '취소·반품 신청', href: '/admin/orders/claims', icon: <svg />, count: 0 },
    ],
  },
];

afterEach(cleanup);

describe('activeAdminHref', () => {
  it('가장 구체적인 메뉴 하나만 고른다', () => {
    expect(activeAdminHref(sections, '/admin/orders/claims')).toBe('/admin/orders/claims');
    expect(activeAdminHref(sections, '/admin/orders/1024')).toBe('/admin/orders');
  });
  it('exact 메뉴는 하위 경로에 걸리지 않고, 이름만 비슷한 경로도 걸리지 않는다', () => {
    expect(activeAdminHref(sections, '/admin')).toBe('/admin');
    expect(activeAdminHref(sections, '/admin/unknown')).toBeUndefined();
    expect(activeAdminHref(sections, '/admin/orders-old')).toBeUndefined();
  });
});

describe('AdminShell', () => {
  it('현재 메뉴를 표시하고 0건은 배지를 달지 않는다', () => {
    render(<AdminShell brand="관리자" sections={sections} currentPath="/admin/orders">본문</AdminShell>);
    expect(screen.getByRole('link', { name: /주문 관리/ })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: /주문 관리/ })).toHaveTextContent('4');
    expect(screen.getByRole('link', { name: '취소·반품 신청' })).not.toHaveAttribute('aria-current');
  });
  it('Ctrl+K 로 빠른 이동을 연다', () => {
    const open = vi.fn();
    render(<AdminShell brand="관리자" sections={sections} currentPath="/admin" onOpenSearch={open}>본문</AdminShell>);
    fireEvent.keyDown(document, { key: 'k', ctrlKey: true });
    expect(open).toHaveBeenCalledTimes(1);
  });
  it('서랍을 열면 닫기 버튼으로, Esc 로 닫으면 연 버튼으로 초점이 간다', () => {
    render(<AdminShell brand="관리자" sections={sections} currentPath="/admin">본문</AdminShell>);
    const opener = screen.getByRole('button', { name: '메뉴 열기' });
    fireEvent.click(opener);
    expect(screen.getByRole('button', { name: '메뉴 닫기' })).toHaveFocus();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(opener).toHaveAttribute('aria-expanded', 'false');
    expect(opener).toHaveFocus();
  });
});

describe('AdminCommandMenu', () => {
  const targets = [{ label: '주문', href: (q: string) => `/admin/orders?q=${encodeURIComponent(q)}` }];

  it('띄어쓰기를 무시하고 거르며 검색어가 있을 때만 목록 검색을 붙인다', () => {
    expect(adminCommandOptions(sections, targets, '').map((o) => o.label)).toEqual(['운영 홈', '주문 관리', '취소·반품 신청']);
    expect(adminCommandOptions(sections, targets, '주문관리')[0].href).toBe('/admin/orders');
    expect(adminCommandOptions(sections, targets, '1024')).toEqual([
      { href: '/admin/orders?q=1024', label: '주문에서 ‘1024’ 찾기' },
    ]);
  });
  it('화살표와 Enter 로 고르고, 한글 조합 중 Enter 는 무시한다', () => {
    const select = vi.fn();
    render(<AdminCommandMenu sections={sections} onSelect={select} onClose={() => {}} />);
    const input = screen.getByRole('combobox');
    expect(input).toHaveFocus();
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'Enter', isComposing: true });
    expect(select).not.toHaveBeenCalled();
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(select).toHaveBeenCalledWith('/admin/orders');
  });
});

describe('AdminWorkQueue', () => {
  const item = (id: string, count: number | null) => ({ id, label: id, description: '', href: `/${id}`, count });

  it('대기 건을 먼저, 조회 실패를 다음에 두고 0건은 접는다', () => {
    render(<AdminWorkQueue items={[item('영건', 0), item('실패', null), item('대기', 3)]} />);
    const rows = screen.getAllByRole('listitem').map((li) => li.textContent);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toContain('3건');
    expect(rows[1]).toContain('조회 실패');
    expect(screen.getByText('대기 없음').parentElement).toHaveTextContent('영건');
  });
  it('모두 0건이면 끝났다고 알리고, 실패가 섞이면 알리지 않는다', () => {
    const { rerender } = render(<AdminWorkQueue items={[item('영건', 0)]} />);
    expect(screen.getByText('지금 처리할 일이 없습니다.')).toBeInTheDocument();
    rerender(<AdminWorkQueue items={[item('영건', 0), item('실패', null)]} />);
    expect(screen.queryByText('지금 처리할 일이 없습니다.')).not.toBeInTheDocument();
  });
});

describe('AdminBulkBar / AdminViewTabs', () => {
  it('선택이 없으면 그리지 않는다', () => {
    const { container } = render(<AdminBulkBar count={0} onClear={() => {}}>x</AdminBulkBar>);
    expect(container).toBeEmptyDOMElement();
  });
  it('건수를 모르는 탭에는 숫자를 적지 않는다', () => {
    render(<AdminViewTabs currentHref="/a" tabs={[{ label: '전체', href: '/a' }, { label: '출고 대기', href: '/b', count: 0 }]} />);
    expect(screen.getByRole('link', { name: '전체' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: /출고 대기/ })).toHaveTextContent('0');
  });
});
