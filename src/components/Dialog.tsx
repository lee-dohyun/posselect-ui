import { CSSProperties, MouseEvent, ReactNode, useEffect, useRef, useId } from 'react';
import { BlueprintCorners } from './Blueprint';

// 비활성 버튼은 초점을 못 받으므로 뺀다 - 마지막 버튼이 비활성이면 Tab 이 모달 밖으로 빠졌다(gateway#421).
const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface DialogProps {
  title: string;
  children: ReactNode;
  actions?: ReactNode;
  onClose?: () => void;
  /** Overrides the default 440px cap (still clamped to 100% viewport width) — use for content that needs more line length, e.g. long-form text. */
  maxWidth?: number;
}

/**
 * Modal at the top elevation — matches Industry's components/dialog.html.
 * Fixed-height chrome (title/actions) with an internally scrolling body, so content longer
 * than the viewport (long-form text, tall forms on a phone with the keyboard open) stays
 * reachable instead of silently overflowing past the screen edge.
 */
export function Dialog({ title, children, actions, onClose, maxWidth }: DialogProps) {
  const stop = (e: MouseEvent) => e.stopPropagation();
  const dialogRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  // 부모가 렌더마다 새 onClose 를 넘겨도 아래 초점 effect 가 다시 돌지 않게 한다 - 다시 돌면
  // 입력 중이던 칸에서 첫 요소로 초점이 튄다(gateway#421).
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });
  const titleId = useId();

  // 본문이 넘쳐 스크롤될 때만 Tab 으로 닿게 한다 - 버튼이 없는 긴 글(약관 등)은 초점을 받아야
  // 키보드로 스크롤할 수 있다. 내용이 늦게 채워지므로 매 렌더 뒤에 다시 잰다(gateway#421).
  useEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    if (body.scrollHeight > body.clientHeight) body.tabIndex = 0;
    else body.removeAttribute('tabindex');
  });

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    
    if (dialogRef.current) {
      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      const initial = focusable.find((el) => el !== bodyRef.current) ?? focusable[0];
      initial?.focus();
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current?.();
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, []);

  return (
    <div className="dialog-backdrop" onClick={onClose}>
      <div
        ref={dialogRef}
        className="dialog blueprint"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={stop}
        style={maxWidth ? ({ '--dialog-max-width': `${maxWidth}px` } as CSSProperties) : undefined}
      >
        <BlueprintCorners />
        <h2 className="dialog-title" id={titleId}>{title}</h2>
        <div ref={bodyRef} className="dialog-body" role="group" aria-labelledby={titleId}>{children}</div>
        {actions && <div className="dialog-actions">{actions}</div>}
      </div>
    </div>
  );
}
