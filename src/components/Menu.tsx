import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { IconName } from '../icons';
import { Icon } from '../icons';
import { cx } from './cx';

export type MenuItem = { label: ReactNode; icon?: IconName; onSelect: () => void; danger?: boolean; disabled?: boolean } | 'separator';

/** 펼침 메뉴 — <details> 로 열고 닫는다(트리거가 버튼이어도 열림). 바깥을 누르거나 항목을 고르면, Esc 로 닫힌다 */
export function Menu({ trigger, items, align = 'right', className }: { trigger: ReactNode; items: MenuItem[]; align?: 'left' | 'right'; className?: string }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (ref.current?.open && !ref.current.contains(e.target as Node)) ref.current.open = false;
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && ref.current?.open && (ref.current.open = false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => (document.removeEventListener('mousedown', close), document.removeEventListener('keydown', esc));
  }, []);
  return (
    <details ref={ref} className={cx('ds-menu', align === 'left' && 'ds-menu--left', className)}>
      {/* 트리거가 <button> 이면 클릭을 버튼이 받아 <summary> 가 열리지 않는다 — 직접 여닫는다 */}
      <summary
        onClick={(e) => {
          e.preventDefault();
          if (ref.current) ref.current.open = !ref.current.open;
        }}
      >
        {trigger}
      </summary>
      <div className="ds-menu__list" role="menu">
        {items.map((it, i) =>
          it === 'separator' ? (
            <div key={i} className="ds-menu__sep" />
          ) : (
            <button
              key={i}
              type="button"
              role="menuitem"
              disabled={it.disabled}
              className={cx('ds-menu__item', it.danger && 'ds-menu__item--danger')}
              onClick={() => {
                if (ref.current) ref.current.open = false;
                it.onSelect();
              }}
            >
              {it.icon && <Icon name={it.icon} />}
              {it.label}
            </button>
          ),
        )}
      </div>
    </details>
  );
}

export type ComboOption = { value: string; label: string; hint?: string };

/** 찾아 고르기 — 글자를 치면 거른다. ↑↓ Enter Esc */
export function Combobox({
  options,
  value,
  onChange,
  placeholder,
  size = 'md',
  disabled,
  className,
}: {
  options: ComboOption[];
  value: string | null;
  onChange: (value: string) => void;
  placeholder?: string;
  size?: 'sm' | 'md';
  disabled?: boolean;
  className?: string;
}) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const current = options.find((o) => o.value === value);
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (s ? options.filter((o) => `${o.label} ${o.hint ?? ''} ${o.value}`.toLowerCase().includes(s)) : options).slice(0, 100);
  }, [q, options]);
  const pick = (o: ComboOption) => {
    onChange(o.value);
    setQ('');
    setOpen(false);
  };
  return (
    <div className={cx('ds-combo', className)}>
      <input
        className={cx('ds-input', size === 'sm' && 'ds-input--sm')}
        role="combobox"
        aria-expanded={open}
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
          if (e.key === 'ArrowDown') (e.preventDefault(), setHi((h) => Math.min(h + 1, shown.length - 1)));
          else if (e.key === 'ArrowUp') (e.preventDefault(), setHi((h) => Math.max(h - 1, 0)));
          else if (e.key === 'Enter' && shown[hi]) (e.preventDefault(), pick(shown[hi]));
          else if (e.key === 'Escape') setOpen(false);
        }}
      />
      {open && shown.length > 0 && (
        <div className="ds-combo__list" role="listbox">
          {shown.map((o, i) => (
            <button key={o.value} type="button" role="option" aria-selected={i === hi} className="ds-combo__opt" onMouseDown={(e) => e.preventDefault()} onClick={() => pick(o)}>
              <span>{o.label}</span>
              {o.hint && <span className="ds-combo__hint">{o.hint}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
