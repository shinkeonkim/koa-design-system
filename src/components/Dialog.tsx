import { useEffect, useRef, type ReactNode } from 'react';
import { IconButton } from './Button';
import { cx } from './cx';

export type DialogProps = {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  size?: 'md' | 'wide' | 'full';
  className?: string;
  children?: ReactNode;
};

/** 네이티브 <dialog> — 초점 가두기·Esc 닫기·초점 되돌리기를 브라우저에 맡긴다 */
export function Dialog({ open, onClose, title, description, footer, size = 'md', className, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className={cx('ds-dialog', size !== 'md' && `ds-dialog--${size}`, className)}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onMouseDown={(e) => {
        // 바깥(배경)을 누르면 닫는다 — dialog 자신이 눌린 것 = 배경
        if (e.target === ref.current) onClose();
      }}
    >
      {open && (
        <>
          {(title || description) && (
            <header className="ds-dialog__header">
              <div style={{ flex: 1, minWidth: 0 }}>
                {title && <h2 className="ds-dialog__title">{title}</h2>}
                {description && <p className="ds-dialog__desc">{description}</p>}
              </div>
              <IconButton icon="x" label="닫기" onClick={onClose} />
            </header>
          )}
          <div className="ds-dialog__body">{children}</div>
          {footer && <footer className="ds-dialog__footer">{footer}</footer>}
        </>
      )}
    </dialog>
  );
}
