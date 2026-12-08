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
  /** vertical: 왼쪽 세로 목록(설정 화면처럼). ↑/↓ 로 옮긴다 */
  orientation?: 'horizontal' | 'vertical';
  /** 탭과 내용 칸을 잇는 이름 — 주면 탭에 id·aria-controls 가 붙는다. 내용 칸에는 tabPanelProps(idPrefix, value) */
  idPrefix?: string;
  className?: string;
  label?: string;
};

/** 탭 내용 칸에 펼쳐 넣는 속성 — <div {...tabPanelProps('settings', tab)}> */
export function tabPanelProps(idPrefix: string, value: string) {
  return { id: `${idPrefix}-panel-${value}`, role: 'tabpanel' as const, 'aria-labelledby': `${idPrefix}-tab-${value}`, tabIndex: 0 };
}

/**
 * 화면 안 구역 바꾸기 — 아래 선으로 지금 탭을 표시한다. 값 고르기(필터·보기 방식)는 Segmented.
 * 높이가 빠듯한 세로 flex 안에서도 줄어들지 않는다(flex-shrink 0). 넘치면 가로로 스크롤(막대는 숨김).
 * 키보드: ←/→(세로면 ↑/↓) 로 옆 탭, Home/End 로 처음·끝 (WAI-ARIA tabs, 선택이 초점을 따라간다)
 */
export function Tabs<T extends string>({ tabs, value, onChange, size = 'md', block, orientation = 'horizontal', idPrefix, className, label }: TabsProps<T>) {
  const usable = tabs.filter((t) => !t.disabled);
  const vertical = orientation === 'vertical';
  const [prevKey, nextKey] = vertical ? ['ArrowUp', 'ArrowDown'] : ['ArrowLeft', 'ArrowRight'];
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    // 지금 초점이 있는 탭 기준(없으면 고른 탭) — 선택과 초점이 어긋난 때에도 옆 탭으로 간다
    const focused = (e.target as HTMLElement).closest<HTMLElement>('[data-tab]')?.dataset.tab;
    const i = usable.findIndex((t) => t.value === (focused ?? value));
    const next = e.key === nextKey ? usable[(i + 1) % usable.length] : e.key === prevKey ? usable[(i - 1 + usable.length) % usable.length] : e.key === 'Home' ? usable[0] : e.key === 'End' ? usable.at(-1) : null;
    if (!next) return;
    e.preventDefault();
    onChange(next.value);
    const el = e.currentTarget.querySelector<HTMLButtonElement>(`[data-tab="${CSS.escape(next.value)}"]`);
    el?.focus();
    el?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };
  return (
    <div
      role="tablist"
      aria-label={label}
      aria-orientation={vertical ? 'vertical' : undefined}
      onKeyDown={onKey}
      className={cx('ds-tabs', size === 'sm' && 'ds-tabs--sm', block && !vertical && 'ds-tabs--block', vertical && 'ds-tabs--vertical', className)}
    >
      {tabs.map((t) => {
        const on = t.value === value;
        return (
          <button
            key={t.value}
            data-tab={t.value}
            type="button"
            role="tab"
            id={idPrefix ? `${idPrefix}-tab-${t.value}` : undefined}
            aria-controls={idPrefix ? `${idPrefix}-panel-${t.value}` : undefined}
            className="ds-tab"
            aria-selected={on}
            tabIndex={on ? 0 : -1}
            disabled={t.disabled}
            title={t.title}
            onClick={() => onChange(t.value)}
          >
            {t.icon && <Icon name={t.icon} />}
            <span className="ds-tab__label">{t.label}</span>
            {t.count !== undefined && <span className="ds-tab__count">{t.count}</span>}
          </button>
        );
      })}
    </div>
  );
}
