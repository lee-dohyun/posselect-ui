/** 관리자 스토리 전용 가짜 데이터. 이름·연락처·주문은 모두 지어낸 값이다(공개 저장소). */
import { ReactNode, useState } from 'react';
import { AdminShell, type AdminNavSection } from '../components/AdminShell';
import { AdminCommandMenu } from '../components/AdminCommandMenu';
import { Tag } from '../components/Tag';

function icon(d: string) {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/** admin.front `lib/menu.ts` 의 메뉴 16개를 업무별로 묶은 것. 이름과 경로는 그대로다. */
export const adminSections: AdminNavSection[] = [
  { items: [{ label: '운영 홈', href: '/admin', exact: true, icon: icon('M3 10l9-7 9 7v11h-6v-7H9v7H3z') }] },
  {
    title: '주문',
    items: [
      { label: '주문 관리', href: '/admin/orders', count: 4, icon: icon('M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2zM9 8h6M9 12h6') },
      { label: '취소·반품 신청', href: '/admin/orders/claims', count: 2, icon: icon('M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3') },
    ],
  },
  {
    title: '상품',
    items: [
      { label: '상품 관리', href: '/admin/products', icon: icon('M12 3l9 5v8l-9 5-9-5V8zM3 8l9 5 9-5M12 13v8') },
      { label: '상품 검수', href: '/admin/submissions', count: 1, icon: icon('M9 3h6v4H9zM15 5h4v16H5V5h4M9 14l2 2 4-4') },
      { label: '카테고리 관리', href: '/admin/categories', icon: icon('M3 6h7l2 3h9v11H3z') },
      { label: '리뷰 관리', href: '/admin/reviews', icon: icon('M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z') },
    ],
  },
  {
    title: '판매자',
    items: [
      { label: '판매자 관리', href: '/admin/sellers', icon: icon('M4 10v11h16V10M3 10l2-7h14l2 7zM10 21v-6h4v6') },
      { label: '입점·광고 문의', href: '/admin/business-inquiries', icon: icon('M3 5h18v14H3zM3 6l9 7 9-7') },
    ],
  },
  {
    title: '회원·고객지원',
    items: [
      { label: '회원 관리', href: '/admin/members', icon: icon('M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8') },
      { label: '등급 관리', href: '/admin/member-grades', icon: icon('M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12M8.5 14 7 22l5-3 5 3-1.5-8') },
      { label: '1:1 문의 관리', href: '/admin/inquiries', icon: icon('M21 4H3v13h5v4l5-4h8z') },
    ],
  },
  {
    title: '콘텐츠',
    items: [
      { label: '배너 관리', href: '/admin/banners', icon: icon('M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6') },
      { label: '공지사항 관리', href: '/admin/notices', icon: icon('M3 11v3l4 .5L18 19V5L7 10.5zM7 14.5V20h3v-4') },
      { label: 'FAQ 관리', href: '/admin/faqs', icon: icon('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.7M12 17v.01') },
    ],
  },
  {
    title: '시스템',
    items: [{ label: '감사 기록', href: '/admin/audit-logs', icon: icon('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2') }],
  },
];

/** 스토리에서 링크를 눌러도 프리뷰가 다른 주소로 떠나지 않게 막는다. */
function stay(e: React.MouseEvent) {
  if ((e.target as HTMLElement).closest('a[href^="/"]')) e.preventDefault();
}

export function AdminFrame({ path, children, collapsed }: { path: string; children: ReactNode; collapsed?: boolean }) {
  const [searching, setSearching] = useState(false);
  return (
    <div onClickCapture={stay}>
      <AdminShell
        brand="PosSelect 관리자"
        sections={adminSections}
        currentPath={path}
        defaultCollapsed={collapsed}
        onOpenSearch={() => setSearching(true)}
        account={
          <>
            <span>홍길동</span>
            <Tag variant="accent">시스템 관리자</Tag>
            <a href="/api/logout">로그아웃</a>
          </>
        }
      >
        {children}
        {searching && (
          <AdminCommandMenu
            sections={adminSections}
            searchTargets={[{ label: '주문', href: (q) => `/admin/orders?q=${encodeURIComponent(q)}` }]}
            onSelect={() => setSearching(false)}
            onClose={() => setSearching(false)}
          />
        )}
      </AdminShell>
    </div>
  );
}

export const won = (n: number) => `${n.toLocaleString('ko-KR')}원`;

export const adminOrders = [
  { id: 1048, at: '12. 22. 14:32', name: '김하나', phone: '010-0000-0101', account: 'hana@example.com', items: 2, price: 89900, status: 'PAID' },
  { id: 1047, at: '12. 22. 11:05', name: '이두리', phone: '010-0000-0102', account: null, items: 1, price: 18500, status: 'PAID' },
  { id: 1046, at: '12. 21. 20:18', name: '박세찬', phone: '010-0000-0103', account: 'sechan@example.com', items: 4, price: 258000, status: 'PAID' },
  { id: 1045, at: '12. 21. 09:41', name: '최네모', phone: '010-0000-0104', account: 'nemo@example.com', items: 1, price: 34900, status: 'PAID' },
  { id: 1044, at: '12. 20. 17:26', name: '정다솜', phone: '010-0000-0105', account: 'dasom@example.com', items: 3, price: 67200, status: 'SHIPPED' },
  { id: 1043, at: '12. 20. 13:02', name: '강여울', phone: '010-0000-0106', account: null, items: 1, price: 129000, status: 'SHIPPED' },
  { id: 1042, at: '12. 19. 08:55', name: '윤새봄', phone: '010-0000-0107', account: 'saebom@example.com', items: 2, price: 45000, status: 'DELIVERED' },
  { id: 1041, at: '12. 18. 22:10', name: '한가람', phone: '010-0000-0108', account: 'garam@example.com', items: 1, price: 22000, status: 'REFUNDED' },
] as const;

const statusTag = {
  PAID: ['success', '결제 완료'],
  SHIPPED: ['accent', '배송중'],
  DELIVERED: ['success', '배송완료'],
  REFUNDED: ['danger', '환불완료'],
} as const;

/** 라벨과 색은 admin.front `lib/orders.ts` 와 같다. */
export function OrderStatus({ status }: { status: keyof typeof statusTag }) {
  const [variant, label] = statusTag[status];
  return <Tag variant={variant}>{label}</Tag>;
}
