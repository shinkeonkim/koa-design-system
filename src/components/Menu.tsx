import { cloneElement, isValidElement, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactElement, type ReactNode } from 'react';
import type { IconName } from '../icons';
import { Icon } from '../icons';
import { Button } from './Button';
import { cx } from './cx';

export type MenuItem = { label: ReactNode; icon?: IconName; onSelect: () => void; danger?: boolean; disabled?: boolean } | 'separator';

type TriggerProps = {
  onClick?: (e: React.MouseEvent) => void;
  onKeyDown?: (e: KeyboardEvent) => void;
  'aria-haspopup'?: 'menu';
  'aria-expanded'?: boolean;
  'aria-controls'?: string;
  role?: string;
  tabIndex?: number;
};

/**
 * 펼침 메뉴 — 트리거는 <Button> 을 그대로 준다(글자면 버튼으로 감싼다).
 * 트리거에 aria-haspopup·aria-expanded 를 붙이고, 열면 첫 항목에 초점, ↑↓ Home End 로 옮기고, Esc·Tab·바깥 누르기로 닫는다.
 */
export function Menu({ trigger, items, align = 'right', label, className }: { trigger: ReactNode; items: MenuItem[]; align?: 'left' | 'right'; label?: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const focusOnOpen = useRef<'first' | 'last' | null>(null);
  const id = useId();

  const enabled = () => Array.from(list.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)') ?? []);
  const triggerEl = () => wrap.current?.firstElementChild as HTMLElement | null;
  const close = (refocus: boolean) => {
    setOpen(false);
    if (refocus) triggerEl()?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const outside = (e: MouseEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', outside);
    if (focusOnOpen.current) {
      const xs = enabled();
      (focusOnOpen.current === 'last' ? xs.at(-1) : xs[0])?.focus();
      focusOnOpen.current = null;
    }
    return () => document.removeEventListener('mousedown', outside);
  }, [open]);

  const onTriggerKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      focusOnOpen.current = e.key === 'ArrowUp' ? 'last' : 'first';
      if (open) {
        const xs = enabled();
        (e.key === 'ArrowUp' ? xs.at(-1) : xs[0])?.focus();
      } else setOpen(true);
    }
  };
  const onListKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const xs = enabled();
    const i = xs.indexOf(document.activeElement as HTMLButtonElement);
    const to = e.key === 'ArrowDown' ? xs[(i + 1) % xs.length] : e.key === 'ArrowUp' ? xs[(i - 1 + xs.length) % xs.length] : e.key === 'Home' ? xs[0] : e.key === 'End' ? xs.at(-1) : null;
    if (to) {
      e.preventDefault();
      to.focus();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      close(true);
    } else if (e.key === 'Tab') setOpen(false);
  };

  const triggerProps: TriggerProps = {
    'aria-haspopup': 'menu',
    'aria-expanded': open,
    'aria-controls': open ? id : undefined,
    onClick: (e) => {
      (isValidElement(trigger) ? (trigger as ReactElement<TriggerProps>).props.onClick : undefined)?.(e);
      // 마우스로 열면 초점은 트리거에 두고, 키보드(Enter·Space)로 열면 첫 항목으로
      if (!open && e.detail === 0) focusOnOpen.current = 'first';
      setOpen((v) => !v);
    },
    onKeyDown: (e) => {
      (isValidElement(trigger) ? (trigger as ReactElement<TriggerProps>).props.onKeyDown : undefined)?.(e);
      onTriggerKey(e);
    },
  };
  const t = isValidElement(trigger) ? (
    cloneElement(trigger as ReactElement<TriggerProps>, triggerProps)
  ) : (
    <Button size="sm" iconAfter="chevron-down" {...(triggerProps as object)}>
      {trigger}
    </Button>
  );

  return (
    <div ref={wrap} className={cx('ds-menu', align === 'left' && 'ds-menu--left', className)}>
      {t}
      {open && (
        <div id={id} ref={list} className="ds-menu__list" role="menu" aria-label={label} onKeyDown={onListKey}>
          {items.map((it, i) =>
            it === 'separator' ? (
              <div key={i} className="ds-menu__sep" role="separator" />
            ) : (
              <button
                key={i}
                type="button"
                role="menuitem"
                tabIndex={-1}
                disabled={it.disabled}
                className={cx('ds-menu__item', it.danger && 'ds-menu__item--danger')}
                onClick={() => {
                  close(true);
                  it.onSelect();
                }}
              >
                {it.icon && <Icon name={it.icon} />}
                {it.label}
              </button>
            ),
          )}
        </div>
      )}
    </div>
  );
}

export type ComboOption = { value: string; label: string; hint?: string };

/** 찾아 고르기 — 글자를 치면 거른다. ↑↓ Enter Esc. label 은 화면 읽기용 이름(보이는 라벨이 있으면 id 로 잇는다) */
export function Combobox({
  options,
  value,
  onChange,
  placeholder,
  size = 'md',
  disabled,
  label,
  id,
  className,
}: {
  options: ComboOption[];
  value: string | null;
  onChange: (value: string) => void;
  placeholder?: string;
  size?: 'sm' | 'md';
  disabled?: boolean;
  /** 읽어 줄 이름 — 보이는 <label htmlFor> 가 없을 때 */
  label?: string;
  /** 입력 칸 id — 보이는 <label htmlFor={id}> 와 잇는다 */
  id?: string;
  className?: string;
}) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const auto = useId();
  const fid = id ?? auto;
  const listId = `${fid}-list`;
  const optId = (i: number) => `${fid}-opt-${i}`;
  const listRef = useRef<HTMLDivElement>(null);
  const current = options.find((o) => o.value === value);
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (s ? options.filter((o) => `${o.label} ${o.hint ?? ''} ${o.value}`.toLowerCase().includes(s)) : options).slice(0, 100);
  }, [q, options]);
  const expanded = open && shown.length > 0;
  useEffect(() => {
    if (expanded) listRef.current?.querySelector(`#${CSS.escape(optId(hi))}`)?.scrollIntoView({ block: 'nearest' });
  });
  const pick = (o: ComboOption) => {
    onChange(o.value);
    setQ('');
    setOpen(false);
  };
  return (
    <div className={cx('ds-combo', className)}>
      <input
        id={fid}
        className={cx('ds-input', size === 'sm' && 'ds-input--sm')}
        role="combobox"
        aria-label={label}
        aria-autocomplete="list"
        aria-expanded={expanded}
        aria-controls={expanded ? listId : undefined}
        aria-activedescendant={expanded && shown[hi] ? optId(hi) : undefined}
        disabled={disabled}
        placeholder={current?.label ?? placeholder}
        value={q}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onChange={(e) => {
          setQ(e.target.value);
          setHi(0);
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') (e.preventDefault(), setOpen(true), setHi((h) => Math.min(h + 1, shown.length - 1)));
          else if (e.key === 'ArrowUp') (e.preventDefault(), setHi((h) => Math.max(h - 1, 0)));
          else if (e.key === 'Enter' && expanded && shown[hi]) (e.preventDefault(), pick(shown[hi]));
          else if (e.key === 'Escape') setOpen(false);
        }}
      />
      {expanded && (
        <div id={listId} ref={listRef} className="ds-combo__list" role="listbox" aria-label={label}>
          {shown.map((o, i) => (
            <div
              key={o.value}
              id={optId(i)}
              role="option"
              aria-selected={o.value === value}
              data-active={i === hi ? '' : undefined}
              className="ds-combo__opt"
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => setHi(i)}
              onClick={() => pick(o)}
            >
              <span>{o.label}</span>
              {o.hint && <span className="ds-combo__hint">{o.hint}</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
