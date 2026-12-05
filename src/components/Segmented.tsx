import type { ReactNode } from 'react';
import { Icon, type IconName } from '../icons';
import { cx } from './cx';

export type SegmentedOption<T extends string> = { value: T; label: ReactNode; icon?: IconName; count?: number; title?: string; disabled?: boolean };

export type SegmentedProps<T extends string> = {
  options: Array<SegmentedOption<T>>;
  value: T;
  onChange: (value: T) => void;
  size?: 'xs' | 'sm';
  block?: boolean;
  label?: string;
  className?: string;
};

/** 여럿 중 하나 고르기(필터·보기 방식). 넘치면 가로로 스크롤 */
export function Segmented<T extends string>({ options, value, onChange, size = 'sm', block, label, className }: SegmentedProps<T>) {
  return (
    <div role="group" aria-label={label} className={cx('ds-seg', size === 'xs' && 'ds-seg--xs', block && 'ds-seg--block', className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          className="ds-seg__item"
          aria-pressed={o.value === value}
          disabled={o.disabled}
          title={o.title}
          onClick={() => onChange(o.value)}
        >
          {o.icon && <Icon name={o.icon} />}
          {o.label}
          {o.count !== undefined && <span className="ds-seg__count">{o.count}</span>}
        </button>
      ))}
    </div>
  );
}

export type TabsProps<T extends string> = { tabs: Array<{ value: T; label: ReactNode; icon?: IconName; count?: number }>; value: T; onChange: (v: T) => void; className?: string; label?: string };

/** 화면 안 구역 바꾸기 — 아래 선으로 지금 탭을 표시 */
export function Tabs<T extends string>({ tabs, value, onChange, className, label }: TabsProps<T>) {
  return (
    <div role="tablist" aria-label={label} className={cx('ds-tabs', className)}>
      {tabs.map((t) => (
        <button key={t.value} type="button" role="tab" className="ds-tab" aria-selected={t.value === value} onClick={() => onChange(t.value)}>
          {t.icon && <Icon name={t.icon} />}
          {t.label}
          {t.count !== undefined && <span className="ds-seg__count">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}
