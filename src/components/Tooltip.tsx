import { cloneElement, isValidElement, useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactElement, type ReactNode, type SyntheticEvent } from 'react';
import { createPortal } from 'react-dom';
import { cx } from './cx';

export type TooltipProps = {
  /** 말풍선 내용 — 짧게 한 줄. 누를 것·고를 것은 넣지 않는다(그건 Menu·Dialog) */
  content: ReactNode;
  /** 감쌀 요소 하나 — 초점을 받을 수 있어야 키보드로도 보인다(button·a·input, 또는 tabIndex) */
  children: ReactElement;
  side?: 'top' | 'bottom';
  /** 올려 두고 몇 ms 뒤에 보일지 — 초점은 바로 */
  delay?: number;
  /** false 를 돌려주면 이번에는 띄우지 않는다(예: 글자가 잘리지 않았을 때) */
  when?: (el: HTMLElement) => boolean;
  /** 감싼 요소의 설명으로 잇는다(aria-describedby). 아이콘 버튼처럼 이름이 이미 같은 말이면 false */
  describe?: boolean;
};

type Pos = { top: number; left: number; side: 'top' | 'bottom' };
const GAP = 6;
const EDGE = 8;

/**
 * 말풍선 — 올리거나 초점이 가면 보이고, Esc·떠나기·스크롤로 사라진다.
 * 네이티브 title 과 달리 키보드로도 보이고 바로 뜨며, 대화상자 안에서는 대화상자 위층에 그린다.
 */
export function Tooltip({ content, children, side = 'top', delay = 400, when, describe = true }: TooltipProps) {
  const id = useId();
  const anchor = useRef<HTMLElement | null>(null);
  const tip = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<Pos | null>(null);

  const show = useCallback(
    (wait: number) => {
      const el = anchor.current;
      if (!el || content == null || content === '' || (when && !when(el))) return;
      clearTimeout(timer.current);
      if (wait <= 0) setOpen(true);
      else timer.current = setTimeout(() => setOpen(true), wait);
    },
    [content, when],
  );
  const hide = useCallback(() => {
    clearTimeout(timer.current);
    setOpen(false);
    setPos(null);
  }, []);

  /** 감싼 요소 옆에 놓는다 — 위(또는 아래)에 자리가 없으면 뒤집고, 화면 끝에서 8px 안쪽. 감싼 요소가 화면 밖이면 닫는다 */
  const place = useCallback(() => {
    if (!anchor.current || !tip.current) return;
    const a = anchor.current.getBoundingClientRect();
    if (a.bottom < 0 || a.top > innerHeight || (!a.width && !a.height)) return hide();
    const t = tip.current.getBoundingClientRect();
    let s: Pos['side'] = side;
    if (s === 'top' && a.top - t.height - GAP < EDGE) s = 'bottom';
    else if (s === 'bottom' && a.bottom + t.height + GAP > innerHeight - EDGE) s = 'top';
    const top = s === 'top' ? a.top - t.height - GAP : a.bottom + GAP;
    const left = Math.min(Math.max(EDGE, a.left + a.width / 2 - t.width / 2), innerWidth - t.width - EDGE);
    setPos({ top, left, side: s });
  }, [side, hide]);

  useLayoutEffect(() => {
    if (open) place();
  }, [open, content, place]);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && hide();
    // 스크롤하면 따라간다 — Tab 으로 초점이 옮겨지며 생기는 스크롤에 닫히지 않게
    const follow = () => requestAnimationFrame(place);
    window.addEventListener('keydown', esc, true);
    window.addEventListener('scroll', follow, true);
    window.addEventListener('resize', hide);
    return () => {
      window.removeEventListener('keydown', esc, true);
      window.removeEventListener('scroll', follow, true);
      window.removeEventListener('resize', hide);
    };
  }, [open, hide, place]);
  useEffect(() => () => clearTimeout(timer.current), []);

  if (!isValidElement(children)) return children;
  const p = children.props as Record<string, unknown>;
  const chain =
    (name: string, fn: (e: SyntheticEvent) => void) =>
    (e: SyntheticEvent) => {
      (p[name] as ((e: SyntheticEvent) => void) | undefined)?.(e);
      fn(e);
    };
  const ref = (el: HTMLElement | null) => {
    anchor.current = el;
    const r = (children as unknown as { ref?: unknown }).ref;
    if (typeof r === 'function') r(el);
    else if (r && typeof r === 'object') (r as { current: unknown }).current = el;
  };
  const host = anchor.current?.closest('dialog[open]') ?? (typeof document !== 'undefined' ? document.body : null);
  const describedBy = [p['aria-describedby'] as string | undefined, describe && open ? id : undefined].filter(Boolean).join(' ') || undefined;

  return (
    <>
      {cloneElement(children as ReactElement<Record<string, unknown>>, {
        ref,
        title: undefined,
        'aria-describedby': describedBy,
        onMouseEnter: chain('onMouseEnter', () => show(delay)),
        onMouseLeave: chain('onMouseLeave', hide),
        onFocus: chain('onFocus', (e) => (e.target as HTMLElement).matches?.(':focus-visible') !== false && show(0)),
        onBlur: chain('onBlur', hide),
        onPointerDown: chain('onPointerDown', hide),
      })}
      {open &&
        host &&
        createPortal(
          <div
            ref={tip}
            id={id}
            role="tooltip"
            className={cx('ds-tooltip', pos && `ds-tooltip--${pos.side}`)}
            style={{ top: pos?.top ?? -9999, left: pos?.left ?? -9999, visibility: pos ? 'visible' : 'hidden' }}
          >
            {content}
          </div>,
          host,
        )}
    </>
  );
}

export type TruncateProps = {
  children: ReactNode;
  /** 잘렸을 때 말풍선에 보일 전체 글 — 없으면 children */
  full?: ReactNode;
  /** 줄 수 — 1(기본)은 한 줄 말줄임, 2 이상은 여러 줄 */
  lines?: number;
  mono?: boolean;
  className?: string;
};

/** 길면 말줄임하고, 실제로 잘렸을 때만 말풍선으로 전체를 보인다 (title= 대신) */
export function Truncate({ children, full, lines = 1, mono, className }: TruncateProps) {
  const clipped = (el: HTMLElement) => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1;
  return (
    <Tooltip content={full ?? children} when={clipped} describe={false}>
      <span className={cx('ds-truncate', lines > 1 && 'ds-truncate--lines', mono && 'ds-mono', className)} style={lines > 1 ? ({ '--ds-lines': lines } as React.CSSProperties) : undefined}>
        {children}
      </span>
    </Tooltip>
  );
}
