import { useEffect, useId, useLayoutEffect, useRef, type ReactNode } from 'react';
import { IconButton } from './Button';
import { cx } from './cx';

export type DialogProps = {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  size?: 'md' | 'wide' | 'full';
  /** center: 가운데 대화상자 · right: 오른쪽 서랍(목록·기록·자세히 보기) */
  side?: 'center' | 'right';
  /** false 면 Esc·배경 누르기·x 로 닫히지 않는다 — 처리 중에만 잠깐 끈다 */
  dismissible?: boolean;
  /** 제목을 보이지 않게 둘 때 읽어 줄 이름 */
  label?: string;
  className?: string;
  children?: ReactNode;
};

/**
 * 네이티브 <dialog> — 초점 가두기·Esc 닫기·초점 되돌리기를 브라우저에 맡긴다.
 * 제목·설명은 aria-labelledby·aria-describedby 로 잇는다.
 */
export function Dialog({ open, onClose, title, description, footer, size = 'md', side = 'center', dismissible = true, label, className, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  // `{열림 && <Dialog open …/>}` 처럼 통째로 사라질 때 — 문서에서 빠지기 전에 닫아야 브라우저가 초점을 연 버튼으로 돌려준다
  useLayoutEffect(() => {
    const d = ref.current;
    return () => d?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={title ? `${id}-title` : undefined}
      aria-describedby={description ? `${id}-desc` : undefined}
      aria-label={!title ? label : undefined}
      className={cx('ds-dialog', size !== 'md' && `ds-dialog--${size}`, side === 'right' && 'ds-dialog--drawer', className)}
      onCancel={(e) => {
        e.preventDefault();
        if (dismissible) onClose();
      }}
      onMouseDown={(e) => {
        // 바깥(배경)을 누르면 닫는다 — dialog 자신이 눌린 것 = 배경
        if (dismissible && e.target === ref.current) onClose();
      }}
    >
      {open && (
        <>
          {(title || description) && (
            <header className="ds-dialog__header">
              <div style={{ flex: 1, minWidth: 0 }}>
                {title && (
                  <h2 id={`${id}-title`} className="ds-dialog__title">
                    {title}
                  </h2>
                )}
                {description && (
                  <p id={`${id}-desc`} className="ds-dialog__desc">
                    {description}
                  </p>
                )}
              </div>
              {dismissible && <IconButton icon="x" label="닫기" onClick={onClose} />}
            </header>
          )}
          <div className="ds-dialog__body">{children}</div>
          {footer && <footer className="ds-dialog__footer">{footer}</footer>}
        </>
      )}
    </dialog>
  );
}
