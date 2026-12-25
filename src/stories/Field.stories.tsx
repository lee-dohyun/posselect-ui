import type { Meta, StoryObj } from '@storybook/react-vite';
import { within, userEvent, expect } from 'storybook/test';
import { Checkbox, Field, Input, Select, Textarea } from '../components/Field';
import { Button } from '../components/Button';

const meta = {
  title: 'Components/Field',
  component: Field,
  parameters: {
    docs: {
      description: {
        component:
          '`Field`는 라벨 + 입력 요소를 묶는 래퍼이고, 실제 입력은 `Input`/`Textarea`/`Select`/`Checkbox`를 children으로 넣는다. ' +
          '포커스 링은 브라우저 기본 파란 링이 아니라 `:focus-visible`의 2px accent 링을 쓴다 — 입력 칸을 탭으로 이동해 확인할 것.',
      },
    },
  },
} satisfies Meta<typeof Field>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    label: '이메일',
    children: <Input placeholder="you@example.com" />,
  },
  decorators: [(Story) => <div style={{ width: 320 }}>{Story()}</div>],
};

export const WithTextarea: Story = {
  args: {
    label: '배송 요청사항',
    children: <Textarea placeholder="부재 시 경비실에 맡겨주세요" />,
  },
  decorators: [(Story) => <div style={{ width: 320 }}>{Story()}</div>],
};

export const RequiredAndHelpText: Story = {
  args: {
    label: '아이디',
    required: true,
    helpText: '영문 소문자/숫자, 4~16자',
    children: <Input placeholder="id" />,
  },
  decorators: [(Story) => <div style={{ width: 320 }}>{Story()}</div>],
};

export const ErrorState: Story = {
  args: {
    label: '이메일',
    required: true,
    error: '올바른 이메일 형식이 아닙니다.',
    children: <Input defaultValue="wrong-email" />,
  },
  decorators: [(Story) => <div style={{ width: 320 }}>{Story()}</div>],
};

export const LoginForm: Story = {
  args: { label: '폼', children: null },
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ width: 320, display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Field label="이메일">
        <Input type="email" placeholder="you@example.com" />
      </Field>
      <Field label="비밀번호">
        <Input type="password" placeholder="********" />
      </Field>
      <Button variant="primary" block>
        로그인
      </Button>
    </div>
  ),
};

export const WithSelect: Story = {
  args: {
    label: '배송 방법',
    helpText: '희망 배송 옵션을 선택하세요.',
    children: (
      <Select defaultValue="standard">
        <option value="standard">일반 배송 (무료)</option>
        <option value="express">빠른 배송 (+3,000원)</option>
        <option value="pickup">매장 픽업</option>
      </Select>
    ),
  },
  decorators: [(Story) => <div style={{ width: 320 }}>{Story()}</div>],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const select = canvas.getByLabelText('배송 방법');
    await expect(select).toHaveValue('standard');
    await userEvent.selectOptions(select, 'express');
    await expect(select).toHaveValue('express');
  },
};

export const SelectError: Story = {
  args: {
    label: '카테고리',
    required: true,
    error: '카테고리를 선택해주세요.',
    children: (
      <Select defaultValue="">
        <option value="">선택하세요</option>
        <option value="parts">부품</option>
        <option value="tools">공구</option>
      </Select>
    ),
  },
  decorators: [(Story) => <div style={{ width: 320 }}>{Story()}</div>],
};

export const WithCheckbox: Story = {
  args: {
    label: '이용약관 동의',
    helpText: '서비스 이용을 위해 필수 항목에 동의해주세요.',
    children: <Checkbox />,
  },
  decorators: [(Story) => <div style={{ width: 320 }}>{Story()}</div>],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const checkbox = canvas.getByRole('checkbox', { name: '이용약관 동의' });
    await expect(checkbox).not.toBeChecked();
    await userEvent.click(checkbox);
    await expect(checkbox).toBeChecked();
  },
};

export const CheckboxStandalone: Story = {
  args: { label: '체크박스', children: null },
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <Checkbox label="기본 체크박스" />
      <Checkbox label="선택됨" defaultChecked />
      <Checkbox label="비활성" disabled />
      <Checkbox label="비활성 (선택됨)" defaultChecked disabled />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const target = canvas.getByRole('checkbox', { name: '기본 체크박스' });
    await userEvent.click(target);
    await expect(target).toBeChecked();
  },
};

export const CheckboxError: Story = {
  args: {
    label: '개인정보 수집 및 이용 동의',
    required: true,
    error: '필수 동의 항목입니다.',
    children: <Checkbox />,
  },
  decorators: [(Story) => <div style={{ width: 320 }}>{Story()}</div>],
};
