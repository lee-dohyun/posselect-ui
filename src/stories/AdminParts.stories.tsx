import type { Meta, StoryObj } from '@storybook/react-vite';
import { AdminViewTabs, AdminWorkQueue } from '../components/AdminList';
import { AdminPageHeader, AdminPanel } from '../components/AdminPage';
import { Button } from '../components/Button';
import { Tag } from '../components/Tag';

const meta = {
  title: '관리자/구성 요소',
  component: AdminPageHeader,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          '`AdminShell`(화면 틀)과 `AdminCommandMenu`(빠른 이동)는 「관리자/화면」에서 실제 배치로 본다. ' +
          'Next.js 에서는 `linkComponent={Link}` 를 넘긴다. 함수를 props 로 받으므로 `"use client"` 파일에서 감싸 쓴다.',
      },
    },
  },
  args: { title: '주문 관리' },
} satisfies Meta<typeof AdminPageHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const PageHeader: Story = {
  name: '페이지 머리말',
  args: {
    title: '주문 #1048',
    back: { label: '주문 관리', href: '#' },
    status: <Tag variant="success">결제 완료</Tag>,
    description: '2026. 12. 22. 14:32 주문',
    actions: <Button variant="primary">운송장 등록</Button>,
  },
};

/** 건수를 모르는 탭에는 숫자를 비운다. */
export const ViewTabs: Story = {
  name: '상태 탭',
  render: () => (
    <AdminPanel flush>
      <AdminViewTabs
        currentHref="#paid"
        tabs={[{ label: '전체', href: '#all', count: 1284 }, { label: '출고 대기', href: '#paid', count: 4 }, { label: '배송중', href: '#shipped' }]}
      />
    </AdminPanel>
  ),
};

export const WorkQueueDone: Story = {
  name: '처리할 일 · 모두 끝남',
  render: () => (
    <AdminPanel title="처리할 일" flush>
      <AdminWorkQueue
        items={['출고 대기 주문', '취소·반품 신청', '1:1 문의'].map((label) => ({ id: label, label, description: '', href: '#', count: 0 }))}
      />
    </AdminPanel>
  ),
};
