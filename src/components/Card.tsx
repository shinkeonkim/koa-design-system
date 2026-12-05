import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from './cx';

export type CardProps = HTMLAttributes<HTMLDivElement> & {
  /** 안쪽 여백(16px) */
  padded?: boolean;
  /** 누를 수 있는 카드 — 올리면 테두리가 짙어진다 */
  interactive?: boolean;
  selected?: boolean;
  /** 흰 면 대신 옅은 회색 면 */
  subtle?: boolean;
};

export function Card({ padded, interactive, selected, subtle, className, ...rest }: CardProps) {
  return (
    <div
      className={cx('ds-card', padded && 'ds-card--pad', interactive && 'ds-card--interactive', selected && 'ds-card--selected', subtle && 'ds-card--subtle', className)}
      {...rest}
    />
  );
}

export type PanelProps = Omit<HTMLAttributes<HTMLElement>, 'title'> & {
  title?: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  actions?: ReactNode;
  /** 몸통 여백을 빼고 내용이 가장자리까지 */
  flush?: boolean;
  bodyClassName?: string;
};

/** 머리(제목·설명·동작) + 몸통이 있는 카드 */
export function Panel({ title, description, icon, actions, flush, className, bodyClassName, children, ...rest }: PanelProps) {
  return (
    <section className={cx('ds-card', className)} {...rest}>
      {(title || actions) && (
        <header className="ds-card__header">
          <div style={{ minWidth: 0 }}>
            {title && (
              <h3 className="ds-card__title">
                {icon}
                {title}
              </h3>
            )}
            {description && <p className="ds-card__desc">{description}</p>}
          </div>
          {actions && <div className="ds-card__actions">{actions}</div>}
        </header>
      )}
      <div className={cx(!flush && 'ds-card__body', bodyClassName)}>{children}</div>
    </section>
  );
}
