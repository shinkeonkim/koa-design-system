import type { KeyboardEvent, ReactNode } from 'react';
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

export type TabItem<T extends string> = { value: T; label: ReactNode; icon?: IconName; count?: number; title?: string; disabled?: boolean };

export type TabsProps<T extends string> = {
  tabs: Array<TabItem<T>>;
  value: T;
  onChange: (v: T) => void;
  /** sm: 좁은 칸(옆 패널·카드 안) */
  size?: 'sm' | 'md';
  /** 탭이 너비를 나눠 갖는다 — 좁은 칸에서 */
  block?: boolean;
  className?: string;
  label?: string;
};

/**
 * 화면 안 구역 바꾸기 — 아래 선으로 지금 탭을 표시한다. 값 고르기(필터·보기 방식)는 Segmented.
 * 높이가 빠듯한 세로 flex 안에서도 줄어들지 않는다(flex-shrink 0). 넘치면 가로로 스크롤(막대는 숨김).
 * 키보드: ←/→ 로 옆 탭, Home/End 로 처음·끝 (WAI-ARIA tabs, 선택이 초점을 따라간다)
 */
export function Tabs<T extends string>({ tabs, value, onChange, size = 'md', block, className, label }: TabsProps<T>) {
  const usable = tabs.filter((t) => !t.disabled);
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = usable.findIndex((t) => t.value === value);
    const next = e.key === 'ArrowRight' ? usable[(i + 1) % usable.length] : e.key === 'ArrowLeft' ? usable[(i - 1 + usable.length) % usable.length] : e.key === 'Home' ? usable[0] : e.key === 'End' ? usable.at(-1) : null;
    if (!next) return;
    e.preventDefault();
    onChange(next.value);
    const el = e.currentTarget.querySelector<HTMLButtonElement>(`[data-tab="${CSS.escape(next.value)}"]`);
    el?.focus();
    el?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };
  return (
    <div role="tablist" aria-label={label} onKeyDown={onKey} className={cx('ds-tabs', size === 'sm' && 'ds-tabs--sm', block && 'ds-tabs--block', className)}>
      {tabs.map((t) => {
        const on = t.value === value;
        return (
          <button key={t.value} data-tab={t.value} type="button" role="tab" className="ds-tab" aria-selected={on} tabIndex={on ? 0 : -1} disabled={t.disabled} title={t.title} onClick={() => onChange(t.value)}>
            {t.icon && <Icon name={t.icon} />}
            <span className="ds-tab__label">{t.label}</span>
            {t.count !== undefined && <span className="ds-tab__count">{t.count}</span>}
          </button>
        );
      })}
    </div>
  );
}
