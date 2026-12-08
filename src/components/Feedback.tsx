import type { HTMLAttributes, ReactNode } from 'react';
import { Icon, type IconName } from '../icons';
import type { Tone } from './Alert';
import { cx } from './cx';

export type ProgressProps = { value?: number; tone?: Extract<Tone, 'accent' | 'success' | 'warning' | 'danger'>; label?: string; className?: string; style?: React.CSSProperties };

/** 진행 막대 — value(0~100)가 없으면 계속 흐른다 */
export function Progress({ value, tone = 'accent', label, className, style }: ProgressProps) {
  const pct = value === undefined ? undefined : Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      className={cx('ds-progress', tone !== 'accent' && `ds-progress--${tone}`, pct === undefined && 'ds-progress--indeterminate', className)}
      style={style}
    >
      <div className="ds-progress__bar" style={{ width: `${pct ?? 35}%` }} />
    </div>
  );
}

export function Spinner({ className, label = '불러오는 중', ...rest }: HTMLAttributes<HTMLSpanElement> & { label?: string }) {
  return <span role="status" aria-label={label} className={cx('ds-spinner', className)} {...rest} />;
}

export function Skeleton({ className, style, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx('ds-skeleton', className)} style={{ height: 14, ...style }} aria-hidden {...rest} />;
}

export type EmptyStateProps = {
  icon?: IconName;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  /** 아이콘 없이 작게 — 표·카드 안 */
  compact?: boolean;
  /** 한 줄 — 목록 자리에 「아직 … 없습니다 — 설명」. 가운데 정렬 없이 왼쪽에 */
  inline?: boolean;
  className?: string;
};

export function EmptyState({ icon = 'inbox', title, description, action, compact, inline, className }: EmptyStateProps) {
  if (inline)
    return (
      <div className={cx('ds-empty', 'ds-empty--inline', className)}>
        <span className="ds-empty__title">{title}</span>
        {description && <span className="ds-empty__desc">{description}</span>}
        {action}
      </div>
    );
  return (
    <div className={cx('ds-empty', compact && 'ds-empty--compact', className)}>
      {!compact && (
        <span className="ds-empty__icon">
          <Icon name={icon} size={18} />
        </span>
      )}
      <div className="ds-empty__title">{title}</div>
      {description && <div className="ds-empty__desc">{description}</div>}
      {action && <div style={{ marginTop: 8 }}>{action}</div>}
    </div>
  );
}

export type StatProps = Omit<HTMLAttributes<HTMLElement>, 'title'> & {
  label: ReactNode;
  value: ReactNode;
  hint?: ReactNode;
  icon?: IconName;
  tone?: Tone;
  /** 누르면 고르는 칸 — 고른 상태 */
  pressed?: boolean;
  onClick?: () => void;
};

/** 숫자 칸 — 대시보드 맨 위 */
export function Stat({ label, value, hint, icon, tone, pressed, onClick, className, ...rest }: StatProps) {
  const color = tone && tone !== 'neutral' ? `var(--ds-${tone})` : undefined;
  const inner = (
    <>
      <span className="ds-stat__label">
        {icon && <Icon name={icon} style={{ color }} />}
        {label}
      </span>
      <span className="ds-stat__value" style={{ color }}>
        {value}
      </span>
      {hint && <span className="ds-stat__hint">{hint}</span>}
    </>
  );
  return onClick ? (
    <button type="button" className={cx('ds-stat', className)} aria-pressed={pressed} onClick={onClick} {...rest}>
      {inner}
    </button>
  ) : (
    <div className={cx('ds-stat', className)} {...rest}>
      {inner}
    </div>
  );
}
