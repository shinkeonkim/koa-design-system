import { useId, useRef, useState, type DragEvent, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { Icon, type IconName } from '../icons';
import { Button } from './Button';
import { cx } from './cx';

export type DisclosureProps = {
  title: ReactNode;
  children: ReactNode;
  /** 제목 오른쪽 — 개수·상태 배지 */
  meta?: ReactNode;
  icon?: IconName;
  defaultOpen?: boolean;
  /** 바깥에서 쥘 때 */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** card: 선과 바탕이 있는 칸 · plain: 글 흐름 안 */
  variant?: 'card' | 'plain';
  className?: string;
};

/**
 * 접고 펴는 칸 — <details> 대신. 버튼은 aria-expanded·aria-controls, 내용은 region.
 * 자세한 설정·기록·고급 옵션처럼 「대부분은 안 봐도 되는 것」에만 쓴다.
 */
export function Disclosure({ title, children, meta, icon, defaultOpen = false, open, onOpenChange, variant = 'card', className }: DisclosureProps) {
  const id = useId();
  const [inner, setInner] = useState(defaultOpen);
  const isOpen = open ?? inner;
  const toggle = () => {
    if (open === undefined) setInner(!isOpen);
    onOpenChange?.(!isOpen);
  };
  return (
    <div className={cx('ds-disclosure', variant === 'plain' && 'ds-disclosure--plain', className)} data-open={isOpen || undefined}>
      <button type="button" id={`${id}-btn`} className="ds-disclosure__head" aria-expanded={isOpen} aria-controls={`${id}-body`} onClick={toggle}>
        <Icon name="chevron-right" size={14} className="ds-disclosure__chevron" />
        {icon && <Icon name={icon} size={14} />}
        <span className="ds-disclosure__title">{title}</span>
        {meta && <span className="ds-disclosure__meta">{meta}</span>}
      </button>
      <div id={`${id}-body`} role="region" aria-labelledby={`${id}-btn`} className="ds-disclosure__body" hidden={!isOpen}>
        {children}
      </div>
    </div>
  );
}

export type FileDropProps = {
  onFiles: (files: File[]) => void;
  /** input accept — 'image/*', '.md,.txt' */
  accept?: string;
  multiple?: boolean;
  /** 「파일을 여기에 끌어다 놓거나」 다음 버튼 글자 */
  label?: ReactNode;
  /** 받을 수 있는 형식·크기 안내 */
  hint?: ReactNode;
  disabled?: boolean;
  /** compact: 한 줄(입력 칸 아래) */
  compact?: boolean;
  className?: string;
};

const matches = (f: File, accept?: string) => {
  if (!accept) return true;
  return accept.split(',').some((a) => {
    const t = a.trim().toLowerCase();
    if (!t) return false;
    if (t.startsWith('.')) return f.name.toLowerCase().endsWith(t);
    if (t.endsWith('/*')) return f.type.startsWith(t.slice(0, -1));
    return f.type === t;
  });
};

/** 파일 받기 — 끌어다 놓기와 「파일 고르기」 버튼(키보드) 둘 다. accept 에 안 맞는 파일은 걸러 낸다 */
export function FileDrop({ onFiles, accept, multiple = true, label = '파일 고르기', hint, disabled, compact, className }: FileDropProps) {
  const input = useRef<HTMLInputElement>(null);
  const depth = useRef(0);
  const [over, setOver] = useState(false);
  const [rejected, setRejected] = useState(0);
  const take = (list: FileList | null) => {
    if (!list || disabled) return;
    const all = Array.from(list);
    const ok = all.filter((f) => matches(f, accept)).slice(0, multiple ? undefined : 1);
    setRejected(all.length - ok.length);
    if (ok.length) onFiles(ok);
  };
  const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer?.types ?? []).includes('Files');
  return (
    <div
      className={cx('ds-filedrop', compact && 'ds-filedrop--compact', over && 'ds-filedrop--over', disabled && 'ds-filedrop--disabled', className)}
      onDragEnter={(e) => {
        if (!hasFiles(e) || disabled) return;
        e.preventDefault();
        depth.current++;
        setOver(true);
      }}
      onDragOver={(e) => {
        if (!hasFiles(e) || disabled) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
      }}
      onDragLeave={() => {
        depth.current = Math.max(0, depth.current - 1);
        if (!depth.current) setOver(false);
      }}
      onDrop={(e) => {
        if (!hasFiles(e)) return;
        e.preventDefault();
        depth.current = 0;
        setOver(false);
        take(e.dataTransfer.files);
      }}
    >
      {!compact && (
        <span className="ds-filedrop__icon">
          <Icon name="upload" size={18} />
        </span>
      )}
      <span className="ds-filedrop__text">
        {over ? '놓으면 올립니다' : '파일을 여기에 끌어다 놓거나'}
        <Button size="sm" variant="secondary" disabled={disabled} onClick={() => input.current?.click()}>
          {label}
        </Button>
      </span>
      {(hint || rejected > 0) && (
        <span className={cx('ds-filedrop__hint', rejected > 0 && 'ds-filedrop__hint--warn')} aria-live="polite">
          {rejected > 0 ? `받을 수 없는 형식 ${rejected}개는 뺐습니다${hint ? ' · ' : ''}` : ''}
          {hint}
        </span>
      )}
      <input
        ref={input}
        type="file"
        hidden
        accept={accept}
        multiple={multiple}
        onChange={(e) => {
          take(e.target.files);
          e.target.value = '';
        }}
      />
    </div>
  );
}

export type ResizeHandleProps = {
  /** 지금 너비(unit 단위) */
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  /** 두 번 누르기·Enter 로 되돌릴 값 */
  defaultValue?: number;
  /** 끄는 경계가 칸의 오른쪽이면 right(오른쪽으로 끌면 넓어짐) */
  edge?: 'left' | 'right';
  unit?: 'px' | 'rem';
  /** 화살표 한 번에 움직일 양 */
  step?: number;
  /** 무엇의 너비인지 — 「목록 칸 너비」 */
  label: string;
  /** 끌기를 마쳤을 때(저장) */
  onCommit?: (value: number) => void;
  className?: string;
};

/**
 * 두 칸 사이 경계 — 끌어서 너비를 바꾼다. role=separator 라 Tab 으로 가서 ←/→·Home·End 로도 바꾸고,
 * 두 번 누르거나 Enter 면 기본 너비로.
 */
export function ResizeHandle({ value, min, max, onChange, defaultValue, edge = 'right', unit = 'px', step, label, onCommit, className }: ResizeHandleProps) {
  const st = step ?? (unit === 'rem' ? 1 : 16);
  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  const set = (v: number, commit = true) => {
    const c = clamp(Math.round(v * 4) / 4);
    onChange(c);
    if (commit) onCommit?.(c);
  };
  const start = (e: ReactPointerEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const px = unit === 'rem' ? parseFloat(getComputedStyle(document.documentElement).fontSize) || 16 : 1;
    const x0 = e.clientX;
    const v0 = value;
    const sign = edge === 'right' ? 1 : -1;
    let last = v0;
    const move = (ev: PointerEvent) => {
      last = clamp(Math.round((v0 + (sign * (ev.clientX - x0)) / px) * 4) / 4);
      onChange(last);
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      document.body.classList.remove('ds-resizing');
      onCommit?.(last);
    };
    document.body.classList.add('ds-resizing');
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  const key = (e: KeyboardEvent) => {
    const grow = edge === 'right' ? 'ArrowRight' : 'ArrowLeft';
    const shrink = edge === 'right' ? 'ArrowLeft' : 'ArrowRight';
    if (e.key === grow) set(value + st);
    else if (e.key === shrink) set(value - st);
    else if (e.key === 'Home') set(min);
    else if (e.key === 'End') set(max);
    else if (e.key === 'Enter' && defaultValue !== undefined) set(defaultValue);
    else return;
    e.preventDefault();
  };
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={0}
      className={cx('ds-resize', edge === 'left' && 'ds-resize--left', className)}
      onPointerDown={start}
      onDoubleClick={() => defaultValue !== undefined && set(defaultValue)}
      onKeyDown={key}
    />
  );
}

/** 이 컴퓨터에 기억하는 너비 — ResizeHandle 과 같이. 저장이 막힌 환경이면 이번 실행 동안만 */
export function useStoredSize(key: string, def: number, min: number, max: number) {
  const [v, setV] = useState(() => {
    try {
      const n = Number(localStorage.getItem(key));
      return localStorage.getItem(key) !== null && n >= min && n <= max ? n : def;
    } catch {
      return def;
    }
  });
  const commit = (n: number) => {
    try {
      localStorage.setItem(key, String(n));
    } catch {
      /* 저장 못 함 — 이번 실행 동안만 */
    }
  };
  return { value: v, onChange: setV, onCommit: commit, defaultValue: def, min, max };
}
