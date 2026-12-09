import type { HTMLAttributes } from 'react';
import { Icon, type IconName } from '../icons';
import type { Tone } from './Alert';
import { cx } from './cx';

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: Tone;
  /** 범주 색(1~6) — 뜻 없는 구분(난이도·라벨·계열). 주면 tone 대신 쓴다 */
  cat?: 1 | 2 | 3 | 4 | 5 | 6;
  variant?: 'soft' | 'outline' | 'solid';
  size?: 'sm' | 'md';
  icon?: IconName;
  /** 앞에 색 점 */
  dot?: boolean;
  /** 점이 깜박인다(진행 중) */
  pulse?: boolean;
  mono?: boolean;
};

/** 짧은 상태 표시. 색만으로 뜻을 전하지 않도록 항상 글자를 넣는다 */
export function Badge({ tone = 'neutral', cat, variant = 'soft', size = 'sm', icon, dot, pulse, mono, className, children, ...rest }: BadgeProps) {
  return (
    <span
      className={cx('ds-badge', cat ? `ds-badge--cat-${cat}` : tone !== 'neutral' && `ds-badge--${tone}`, variant !== 'soft' && `ds-badge--${variant}`, size === 'md' && 'ds-badge--md', mono && 'ds-badge--mono', className)}
      {...rest}
    >
      {dot && <span className={cx('ds-dot', pulse && 'ds-dot--pulse')} style={{ width: 6, height: 6 }} aria-hidden />}
      {icon && <Icon name={icon} />}
      {children}
    </span>
  );
}

export function Dot({ tone, pulse, className, style, ...rest }: HTMLAttributes<HTMLSpanElement> & { tone?: Tone; pulse?: boolean }) {
  const color = tone && tone !== 'neutral' ? `var(--ds-${tone})` : 'var(--ds-text-3)';
  return <span className={cx('ds-dot', pulse && 'ds-dot--pulse', className)} style={{ color, ...style }} aria-hidden {...rest} />;
}

export function Kbd({ className, ...rest }: HTMLAttributes<HTMLElement>) {
  return <kbd className={cx('ds-kbd', className)} {...rest} />;
}
