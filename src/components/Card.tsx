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

export type CardHeaderProps = Omit<HTMLAttributes<HTMLElement>, 'title'> & {
  title?: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  actions?: ReactNode;
  /** 제목 태그 — 화면 안 제목 단계에 맞춘다. 기본 h3 */
  as?: 'h2' | 'h3' | 'h4';
};

/**
 * 카드 머리 — 제목·설명·동작 한 줄(아래 선). Card 안에서 몸통을 직접 그릴 때 쓴다.
 * 머리 + 여백 있는 몸통이 다면 Panel 이 더 짧다.
 */
export function CardHeader({ title, description, icon, actions, as: H = 'h3', className, children, ...rest }: CardHeaderProps) {
  return (
    <header className={cx('ds-card__header', className)} {...rest}>
      <div style={{ minWidth: 0, flex: 1 }}>
        {title && (
          <H className="ds-card__title">
            {icon}
            {title}
          </H>
        )}
        {description && <p className="ds-card__desc">{description}</p>}
        {children}
      </div>
      {actions && <div className="ds-card__actions">{actions}</div>}
    </header>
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
      {(title || actions) && <CardHeader title={title} description={description} icon={icon} actions={actions} />}
      <div className={cx(!flush && 'ds-card__body', bodyClassName)}>{children}</div>
    </section>
  );
}
