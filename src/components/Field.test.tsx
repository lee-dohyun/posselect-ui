import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { Checkbox, Field, Select } from './Field';

afterEach(cleanup);

describe('Select with Field', () => {
  it('links label htmlFor to select id and sets default aria attributes', () => {
    render(
      <Field label="배송 방법">
        <Select defaultValue="standard">
          <option value="standard">일반 배송</option>
          <option value="express">빠른 배송</option>
        </Select>
      </Field>,
    );

    const select = screen.getByLabelText('배송 방법');
    expect(select.tagName).toBe('SELECT');
    expect(select).toHaveClass('input', 'select');
    expect(select).not.toHaveClass('input-error');
    expect(select).toHaveAttribute('aria-invalid', 'false');
    expect(select).not.toHaveAttribute('aria-describedby');
  });

  it('connects helpText via aria-describedby when no error is set', () => {
    render(
      <Field label="카테고리" helpText="하나를 선택하세요">
        <Select>
          <option value="a">A</option>
        </Select>
      </Field>,
    );

    const select = screen.getByLabelText('카테고리');
    const help = screen.getByText('하나를 선택하세요');
    expect(select).toHaveAttribute('aria-describedby', help.id);
    expect(select).toHaveAttribute('aria-invalid', 'false');
  });

  it('connects string error via aria-describedby and sets aria-invalid', () => {
    render(
      <Field label="카테고리" error="카테고리를 선택해주세요" helpText="도움말">
        <Select>
          <option value="">선택</option>
        </Select>
      </Field>,
    );

    const select = screen.getByLabelText('카테고리');
    const alert = screen.getByRole('alert');
    expect(select).toHaveClass('input', 'select', 'input-error');
    expect(select).toHaveAttribute('aria-invalid', 'true');
    expect(select).toHaveAttribute('aria-describedby', alert.id);
  });

  it('does not attach a missing error id when error is boolean true', () => {
    render(
      <Field label="카테고리" error={true} helpText="도움말">
        <Select>
          <option value="">선택</option>
        </Select>
      </Field>,
    );

    const select = screen.getByLabelText('카테고리');
    expect(select).toHaveClass('input-error');
    expect(select).toHaveAttribute('aria-invalid', 'true');
    expect(select).not.toHaveAttribute('aria-describedby');
  });

  it('supports disabled and onChange', () => {
    const handleChange = vi.fn();
    const { rerender } = render(
      <Field label="정렬">
        <Select defaultValue="latest" onChange={handleChange}>
          <option value="latest">최신순</option>
          <option value="price">가격순</option>
        </Select>
      </Field>,
    );

    const select = screen.getByLabelText('정렬');
    fireEvent.change(select, { target: { value: 'price' } });
    expect(handleChange).toHaveBeenCalledTimes(1);
    expect(select).toHaveValue('price');

    rerender(
      <Field label="정렬">
        <Select defaultValue="latest" disabled>
          <option value="latest">최신순</option>
        </Select>
      </Field>,
    );
    expect(screen.getByLabelText('정렬')).toBeDisabled();
  });
});

describe('Checkbox', () => {
  it('works standalone with label and toggles checked state', () => {
    const handleChange = vi.fn();
    render(<Checkbox label="마케팅 수신 동의" onChange={handleChange} />);

    const checkbox = screen.getByRole('checkbox', { name: '마케팅 수신 동의' });
    expect(checkbox).not.toBeChecked();
    expect(checkbox).toHaveAttribute('aria-invalid', 'false');

    fireEvent.click(checkbox);
    expect(checkbox).toBeChecked();
    expect(handleChange).toHaveBeenCalledTimes(1);
  });

  it('links to Field htmlFor, aria-invalid, and string error aria-describedby', () => {
    render(
      <Field label="이용약관 동의" error="필수 항목에 동의해주세요">
        <Checkbox />
      </Field>,
    );

    const checkbox = screen.getByRole('checkbox', { name: '이용약관 동의' });
    const alert = screen.getByRole('alert');
    expect(checkbox).toHaveAttribute('aria-invalid', 'true');
    expect(checkbox).toHaveAttribute('aria-describedby', alert.id);
    expect(checkbox.closest('label')).toHaveClass('checkbox', 'checkbox-error');
  });

  it('links Field helpText and avoids dangling error id for boolean error', () => {
    const { rerender } = render(
      <Field label="자동 로그인" helpText="공용 기기에서는 해제하세요">
        <Checkbox />
      </Field>,
    );

    const checkbox = screen.getByRole('checkbox', { name: '자동 로그인' });
    const help = screen.getByText('공용 기기에서는 해제하세요');
    expect(checkbox).toHaveAttribute('aria-describedby', help.id);

    rerender(
      <Field label="자동 로그인" error={true} helpText="공용 기기에서는 해제하세요">
        <Checkbox />
      </Field>,
    );
    const invalidCheckbox = screen.getByRole('checkbox', { name: '자동 로그인' });
    expect(invalidCheckbox).toHaveAttribute('aria-invalid', 'true');
    expect(invalidCheckbox).not.toHaveAttribute('aria-describedby');
  });

  it('applies checkbox-disabled class and disables input', () => {
    render(<Checkbox label="비활성 항목" disabled />);

    const checkbox = screen.getByRole('checkbox', { name: '비활성 항목' });
    expect(checkbox).toBeDisabled();
    expect(checkbox.closest('label')).toHaveClass('checkbox', 'checkbox-disabled');
  });

  it('does not produce nested label elements inside Field', () => {
    const { container } = render(
      <Field label="개인정보 수집 동의">
        <Checkbox />
      </Field>,
    );

    expect(container.querySelector('label label')).toBeNull();
  });
});
