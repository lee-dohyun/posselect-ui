import { describe, it, expect } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { Dialog } from './Dialog';

describe('Dialog', () => {
  it('마지막 버튼이 비활성이어도 Tab 이 모달 안에서 돈다', () => {
    render(
      <Dialog title="등급 조정" actions={<><button>닫기</button><button disabled>저장</button></>}>
        <input aria-label="사유" />
      </Dialog>,
    );
    expect(screen.getByLabelText('사유')).toHaveFocus();
    screen.getByRole('button', { name: '닫기' }).focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(screen.getByLabelText('사유')).toHaveFocus();
  });

  it('부모가 새 onClose 로 다시 그려도 입력 중이던 칸의 초점을 뺏지 않는다', () => {
    const view = (onClose: () => void) => (
      <Dialog title="주소" onClose={onClose}>
        <input aria-label="이름" />
        <input aria-label="연락처" />
      </Dialog>
    );
    const { rerender } = render(view(() => {}));
    screen.getByLabelText('연락처').focus();
    let closed = 0;
    rerender(view(() => { closed += 1; }));
    expect(screen.getByLabelText('연락처')).toHaveFocus();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(closed).toBe(1);
  });
});
