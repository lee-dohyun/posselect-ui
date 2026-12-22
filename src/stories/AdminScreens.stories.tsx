import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { AdminBulkBar, AdminViewTabs, AdminWorkQueue } from '../components/AdminList';
import { AdminColumns, AdminPageHeader, AdminPanel, AdminSaveBar } from '../components/AdminPage';
import { Button } from '../components/Button';
import { Dialog } from '../components/Dialog';
import { EmptyState } from '../components/EmptyState';
import { Field, Input, Textarea } from '../components/Field';
import { Pagination } from '../components/Pagination';
import { SkeletonBlock } from '../components/Skeleton';
import { Table } from '../components/Table';
import { Tag } from '../components/Tag';
import { Timeline } from '../components/Timeline';
import { AdminFrame, OrderStatus, adminOrders, won } from './adminFixtures';

/**
 * 새 관리자 화면의 기준안(posselect-ui#81). `admin.front` 는 이 스토리를 보고 화면을 바꾼다.
 * 데이터는 모두 가짜이고, 지금 API 로 얻을 수 있는 항목만 썼다.
 */
const meta = {
  title: '관리자/화면',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          '새 관리자 화면의 기준안이다. 메뉴는 업무별로 묶어 왼쪽에 두고, 운영 홈은 처리할 일부터 보여 준다. ' +
          '목록은 상태 탭 → 검색 → 표 → 쪽수 순서로, 상세와 편집은 왼쪽 본문 + 오른쪽 참고 정보로 통일한다. ' +
          '화면마다 primary 버튼은 하나만 둔다. 데이터는 모두 가짜다.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const work = [
  { id: 'orders', label: '출고 대기 주문', description: '결제가 끝나 운송장 등록을 기다립니다', href: '/admin/orders?status=PAID', count: 4 },
  { id: 'claims', label: '취소·반품 신청', description: '승인하거나 반려해야 합니다', href: '/admin/orders/claims', count: 2 },
  { id: 'submissions', label: '상품 검수', description: '자동 검사를 통과해 최종 심사를 기다립니다', href: '/admin/submissions', count: 1 },
  { id: 'inquiries', label: '1:1 문의', description: '고객이 답변을 기다립니다', href: '/admin/inquiries', count: 0 },
  { id: 'reviews', label: '신고된 리뷰', description: '숨김 여부를 정해야 합니다', href: '/admin/reviews', count: 0 },
  { id: 'sellers', label: '입점 심사', description: '심사 시작을 기다립니다', href: '/admin/sellers', count: 0 },
];

function RecentOrders() {
  return (
    <AdminPanel title="최근 주문" actions={<a href="/admin/orders">전체 보기</a>} flush>
      <Table className="admin-table">
        <thead>
          <tr><th>주문번호</th><th>주문일시</th><th>주문자</th><th className="num">금액</th><th>상태</th></tr>
        </thead>
        <tbody>
          {adminOrders.slice(0, 5).map((o) => (
            <tr key={o.id}>
              <td><a href={`/admin/orders/${o.id}`}>#{o.id}</a></td>
              <td>{o.at}</td>
              <td>{o.name}</td>
              <td className="num">{won(o.price)}</td>
              <td><OrderStatus status={o.status} /></td>
            </tr>
          ))}
        </tbody>
      </Table>
    </AdminPanel>
  );
}

/** 처리할 일이 있는 업무만 크게 보인다. 0건은 한 줄로 접힌다. */
export const Home: Story = {
  name: '운영 홈',
  render: () => (
    <AdminFrame path="/admin">
      <AdminPageHeader title="운영 홈" />
      <div className="admin-stack">
        <AdminPanel title="처리할 일" flush><AdminWorkQueue items={work} /></AdminPanel>
        <RecentOrders />
      </div>
    </AdminFrame>
  ),
};

/** 조회에 실패한 업무를 0건처럼 숨기지 않는다. */
export const HomeWithError: Story = {
  name: '운영 홈 · 일부 조회 실패',
  render: () => (
    <AdminFrame path="/admin">
      <AdminPageHeader title="운영 홈" />
      <AdminPanel title="처리할 일" flush>
        <AdminWorkQueue items={work.map((w) => (w.id === 'claims' ? { ...w, count: null } : { ...w, count: 0 }))} />
      </AdminPanel>
    </AdminFrame>
  ),
};

const tabs = [
  { label: '전체', href: '/admin/orders', count: 128 },
  { label: '출고 대기', href: '/admin/orders?status=PAID', count: 4 },
  { label: '배송중', href: '/admin/orders?status=SHIPPED', count: 9 },
  { label: '배송완료', href: '/admin/orders?status=DELIVERED', count: 107 },
  { label: '취소·환불', href: '/admin/orders?status=REFUNDED', count: 8 },
];

/** 여러 주문을 골라도 운송장번호는 주문마다 따로 받는다. 같은 번호를 여러 주문에 복사하지 않는다. */
function ShipmentDialog({ orders, onClose }: { orders: { id: number; name: string }[]; onClose: () => void }) {
  return (
    <Dialog
      title="운송장 등록"
      onClose={onClose}
      actions={
        <>
          <Button onClick={onClose}>닫기</Button>
          <Button variant="primary" onClick={onClose}>{orders.length > 1 ? `${orders.length}건 등록` : '등록'}</Button>
        </>
      }
    >
      <div className="admin-stack">
        <Field label="택배사" required><Input placeholder="예: CJ대한통운" /></Field>
        {orders.map((o) => (
          <Field key={o.id} label={`주문 #${o.id} · ${o.name} 운송장번호`} required><Input inputMode="numeric" /></Field>
        ))}
        <span className="admin-sub">등록하면 주문이 배송중으로 바뀝니다.</span>
      </div>
    </Dialog>
  );
}

function OrdersScreen({ state = 'ready' }: { state?: 'ready' | 'loading' | 'empty' | 'error' }) {
  const [selected, setSelected] = useState<number[]>([]);
  const [shipping, setShipping] = useState<{ id: number; name: string }[] | null>(null);
  const rows = state === 'ready' ? adminOrders : [];
  const shippable = adminOrders.filter((o) => o.status === 'PAID').map((o) => o.id);
  const toggle = (id: number) => setSelected((s) => (s.includes(id) ? s.filter((v) => v !== id) : [...s, id]));

  return (
    <AdminFrame path="/admin/orders">
      <AdminPageHeader title="주문 관리" />
      <AdminPanel flush>
        <AdminViewTabs tabs={state === 'error' ? tabs.map(({ label, href }) => ({ label, href })) : tabs} currentHref="/admin/orders" />
        {selected.length > 0 ? (
          <AdminBulkBar count={selected.length} onClear={() => setSelected([])}>
            <Button variant="primary" onClick={() => setShipping(adminOrders.filter((o) => selected.includes(o.id)))}>운송장 등록</Button>
          </AdminBulkBar>
        ) : (
          <form className="admin-toolbar" onSubmit={(e) => e.preventDefault()}>
            <input className="input admin-grow" type="search" aria-label="주문 검색" placeholder="주문번호, 이름, 연락처, 이메일" />
            <input className="input" type="date" aria-label="주문일 시작" />
            <span aria-hidden="true">–</span>
            <input className="input" type="date" aria-label="주문일 끝" />
            <Button type="submit">조회</Button>
          </form>
        )}
        {state === 'ready' && (
          <Table className="admin-table">
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    aria-label="출고 대기 주문 모두 선택"
                    checked={selected.length === shippable.length}
                    onChange={() => setSelected(selected.length === shippable.length ? [] : [...shippable])}
                  />
                </th>
                <th>주문번호</th><th>주문일시</th><th>주문자</th><th className="num">상품수</th><th className="num">금액</th><th>상태</th><th>다음 작업</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((o) => (
                <tr key={o.id} aria-selected={selected.includes(o.id)}>
                  <td>
                    <input
                      type="checkbox"
                      aria-label={`주문 ${o.id} 선택`}
                      disabled={o.status !== 'PAID'}
                      checked={selected.includes(o.id)}
                      onChange={() => toggle(o.id)}
                    />
                  </td>
                  <td><a href={`/admin/orders/${o.id}`}>#{o.id}</a></td>
                  <td>{o.at}</td>
                  <td>{o.name}<span className="admin-sub">{o.account ?? '게스트'}</span></td>
                  <td className="num">{o.items}</td>
                  <td className="num">{won(o.price)}</td>
                  <td><OrderStatus status={o.status} /></td>
                  <td>
                    {o.status === 'PAID' && <Button onClick={() => setShipping([o])}>운송장 등록</Button>}
                    {o.status === 'SHIPPED' && <Button>배송완료 처리</Button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
        {state === 'loading' && (
          <div className="admin-panel-body admin-stack" role="status" aria-label="주문을 불러오는 중">
            {[0, 1, 2, 3, 4].map((i) => <SkeletonBlock key={i} className="skeleton-line" />)}
          </div>
        )}
        {state === 'empty' && (
          <EmptyState icon={<SearchOff />} title="조건에 맞는 주문이 없습니다" description="기간이나 검색어를 바꿔 보세요." action={<Button>조건 초기화</Button>} />
        )}
        {state === 'error' && (
          <EmptyState icon={<SearchOff />} title="주문을 불러오지 못했습니다" description="잠시 뒤 다시 시도해 주세요. 입력한 조건은 그대로 남아 있습니다." action={<Button>다시 시도</Button>} />
        )}
        {state === 'ready' && (
          <div className="admin-list-foot">
            <span>128건 중 1–8</span>
            <Pagination page={1} totalPages={16} onPageChange={() => {}} />
          </div>
        )}
      </AdminPanel>
      {shipping && <ShipmentDialog orders={shipping} onClose={() => setShipping(null)} />}
    </AdminFrame>
  );
}

function SearchOff() {
  return (
    <svg width={40} height={40} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
      <circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3M8 11h6" />
    </svg>
  );
}

/** 상태 탭 → 검색 → 표 → 쪽수. 모든 목록 화면이 이 순서를 따른다. */
export const Orders: Story = { name: '주문 목록', render: () => <OrdersScreen /> };

/** 주문을 고르면 검색 줄 자리가 선택 작업 줄로 바뀐다. */
export const OrdersSelected: Story = {
  name: '주문 목록 · 선택',
  render: () => <OrdersScreen />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('checkbox', { name: '주문 1048 선택' }));
    await userEvent.click(canvas.getByRole('checkbox', { name: '주문 1047 선택' }));
    await expect(canvas.getByRole('region', { name: '선택한 항목 작업' })).toHaveTextContent('2건 선택');
    await expect(canvas.getByRole('checkbox', { name: '주문 1044 선택' })).toBeDisabled();
  },
};

/** 표 안에 있던 택배사·운송장 입력칸을 창으로 옮겼다. */
export const OrdersShipment: Story = {
  name: '주문 목록 · 운송장 등록',
  render: () => <OrdersScreen />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getAllByRole('button', { name: '운송장 등록' })[0]);
    await expect(canvas.getByRole('dialog', { name: '운송장 등록' })).toHaveTextContent('주문 #1048');
  },
};

export const OrdersBulkShipment: Story = {
  name: '주문 목록 · 여러 건 운송장 등록',
  render: () => <OrdersScreen />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('checkbox', { name: '주문 1048 선택' }));
    await userEvent.click(canvas.getByRole('checkbox', { name: '주문 1047 선택' }));
    const bar = canvas.getByRole('region', { name: '선택한 항목 작업' });
    await userEvent.click(within(bar).getByRole('button', { name: '운송장 등록' }));
    await expect(canvas.getAllByRole('textbox', { name: /운송장번호/ })).toHaveLength(2);
  },
};

export const OrdersLoading: Story = { name: '주문 목록 · 불러오는 중', render: () => <OrdersScreen state="loading" /> };
export const OrdersEmpty: Story = { name: '주문 목록 · 결과 없음', render: () => <OrdersScreen state="empty" /> };
export const OrdersError: Story = { name: '주문 목록 · 조회 실패', render: () => <OrdersScreen state="error" /> };

/** 왼쪽은 처리할 내용, 오른쪽은 참고 정보. 운송장 등록을 목록으로 돌아가지 않고 여기서 한다. */
export const OrderDetail: Story = {
  name: '주문 상세',
  render: function Detail() {
    const [shipping, setShipping] = useState(false);
    return (
      <AdminFrame path="/admin/orders/1048">
        <AdminPageHeader
          back={{ label: '주문 관리', href: '/admin/orders' }}
          title="주문 #1048"
          status={<OrderStatus status="PAID" />}
          description="2026. 12. 22. 14:32 주문"
          actions={
            <>
              <Button>전체 환불</Button>
              <Button variant="primary" onClick={() => setShipping(true)}>운송장 등록</Button>
            </>
          }
        />
        <AdminColumns
          side={
            <>
              <AdminPanel title="주문자">
                <dl className="admin-fields">
                  <dt>이름</dt><dd>김하나</dd>
                  <dt>연락처</dt><dd>010-0000-0101</dd>
                  <dt>계정</dt><dd>hana@example.com</dd>
                </dl>
              </AdminPanel>
              <AdminPanel title="배송지">
                <dl className="admin-fields">
                  <dt>받는 분</dt><dd>김하나</dd>
                  <dt>연락처</dt><dd>010-0000-0101</dd>
                  <dt>주소</dt><dd>(00000) 예시시 예시구 예시로 1, 101호</dd>
                </dl>
              </AdminPanel>
              <AdminPanel title="진행 기록">
                <Timeline
                  steps={[
                    { label: '주문 접수', time: '12. 22. 14:32', status: 'done' },
                    { label: '결제 완료', time: '12. 22. 14:33', status: 'active' },
                  ]}
                />
              </AdminPanel>
            </>
          }
        >
          <AdminPanel title="상품" flush>
            <Table className="admin-table">
              <thead><tr><th>상품</th><th className="num">단가</th><th className="num">수량</th><th className="num">금액</th></tr></thead>
              <tbody>
                <tr><td className="admin-truncate">무선 이어폰 Pro</td><td className="num">{won(71400)}</td><td className="num">1</td><td className="num">{won(71400)}</td></tr>
                <tr><td className="admin-truncate">유기농 원두 1kg</td><td className="num">{won(18500)}</td><td className="num">1</td><td className="num">{won(18500)}</td></tr>
              </tbody>
            </Table>
          </AdminPanel>
          <AdminPanel title="결제">
            <dl className="admin-fields">
              <dt>상품 합계</dt><dd className="num">{won(89900)}</dd>
              <dt>등급 할인</dt><dd className="num">-{won(3000)}</dd>
              <dt>배송비</dt><dd className="num">{won(3000)}</dd>
              <dt className="admin-total">결제 금액</dt><dd className="num admin-total">{won(89900)}</dd>
            </dl>
          </AdminPanel>
        </AdminColumns>
        {shipping && <ShipmentDialog orders={[{ id: 1048, name: '김하나' }]} onClose={() => setShipping(false)} />}
      </AdminFrame>
    );
  },
};

/** 긴 입력을 구역으로 나누고, 저장 버튼은 화면 아래에 계속 보이게 둔다. */
export const ProductEdit: Story = {
  name: '상품 편집',
  render: () => (
    <AdminFrame path="/admin/products/301/edit">
      <AdminPageHeader
        back={{ label: '상품 관리', href: '/admin/products' }}
        title="무선 이어폰 Pro"
        status={<Tag variant="success">판매중</Tag>}
      />
      <AdminColumns
        side={
          <>
            <AdminPanel title="분류">
              <div className="admin-stack">
                <Field label="카테고리" required><Input defaultValue="디지털 › 이어폰" /></Field>
                <Field label="브랜드"><Input defaultValue="예시브랜드" /></Field>
              </div>
            </AdminPanel>
            <AdminPanel title="배송"><Field label="배송 배지"><Input defaultValue="최적 배송" /></Field></AdminPanel>
          </>
        }
      >
        <AdminPanel title="기본 정보">
          <div className="admin-form">
            <Field className="wide" label="이름" required><Input defaultValue="무선 이어폰 Pro" /></Field>
            <Field className="wide" label="설명"><Textarea rows={5} defaultValue="주변 소음을 줄여 주는 무선 이어폰입니다." /></Field>
          </div>
        </AdminPanel>
        <AdminPanel title="가격과 재고">
          <div className="admin-form">
            <Field label="판매가" required><Input inputMode="numeric" defaultValue="71400" /></Field>
            <Field label="정가" error="판매가보다 낮습니다. 71,400원 이상으로 입력하세요."><Input inputMode="numeric" defaultValue="70000" /></Field>
            <Field label="재고" required><Input inputMode="numeric" defaultValue="24" /></Field>
          </div>
        </AdminPanel>
      </AdminColumns>
      <AdminSaveBar message="저장하지 않은 변경이 있습니다.">
        <Button>되돌리기</Button>
        <Button variant="primary">저장</Button>
      </AdminSaveBar>
    </AdminFrame>
  ),
};

export const Collapsed: Story = {
  name: '메뉴를 접은 상태',
  render: () => (
    <AdminFrame path="/admin" collapsed>
      <AdminPageHeader title="운영 홈" />
      <AdminPanel title="처리할 일" flush><AdminWorkQueue items={work} /></AdminPanel>
    </AdminFrame>
  ),
};

export const QuickMove: Story = {
  name: '빠른 이동 (Ctrl+K)',
  render: Home.render,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.keyboard('{Control>}k{/Control}');
    await userEvent.type(canvas.getByRole('combobox'), '주문');
    await expect(canvas.getAllByRole('option')).toHaveLength(3);
  },
};
