import { Fragment, useEffect, useRef } from 'react';
import { Kbd } from './Badge';
import { cx } from './cx';

const isMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

const NAMES: Record<string, [mac: string, other: string]> = {
  mod: ['⌘', 'Ctrl'],
  cmd: ['⌘', 'Win'],
  ctrl: ['⌃', 'Ctrl'],
  alt: ['⌥', 'Alt'],
  shift: ['⇧', 'Shift'],
  enter: ['↵', 'Enter'],
  escape: ['Esc', 'Esc'],
  esc: ['Esc', 'Esc'],
  backspace: ['⌫', 'Backspace'],
  tab: ['⇥', 'Tab'],
  up: ['↑', '↑'],
  down: ['↓', '↓'],
  left: ['←', '←'],
  right: ['→', '→'],
  space: ['Space', 'Space'],
};

/** 'mod+shift+k' → ['⌘','⇧','K'] (맥) / ['Ctrl','Shift','K'] */
export function shortcutKeys(combo: string, mac = isMac()): string[] {
  return combo.split('+').map((k) => {
    const n = NAMES[k.toLowerCase()];
    return n ? n[mac ? 0 : 1] : k.length === 1 ? k.toUpperCase() : k;
  });
}

/** 말풍선·메뉴에 쓰는 글 — 맥은 「⌘K」, 그 밖은 「Ctrl+K」 */
export function formatShortcut(combo: string, mac = isMac()): string {
  return shortcutKeys(combo, mac).join(mac ? '' : '+');
}

/** 단축키 표시 — 'mod+k' 를 키 모양으로 */
export function Shortcut({ keys, className }: { keys: string; className?: string }) {
  const parts = shortcutKeys(keys);
  return (
    <span className={cx('ds-shortcut', className)} aria-label={formatShortcut(keys)}>
      {parts.map((p, i) => (
        <Fragment key={i}>
          <Kbd aria-hidden>{p}</Kbd>
        </Fragment>
      ))}
    </span>
  );
}

const TYPING = 'input, textarea, select, [contenteditable=""], [contenteditable="true"]';

function hit(e: KeyboardEvent, combo: string, mac: boolean): boolean {
  const parts = combo.toLowerCase().split('+');
  const key = parts[parts.length - 1];
  const want = new Set(parts.slice(0, -1));
  const mod = want.has('mod');
  const meta = want.has('cmd') || (mod && mac);
  const ctrl = want.has('ctrl') || (mod && !mac);
  if (e.metaKey !== meta || e.ctrlKey !== ctrl || e.altKey !== want.has('alt')) return false;
  const k = e.key.toLowerCase();
  const name = k === ' ' ? 'space' : k === 'arrowup' ? 'up' : k === 'arrowdown' ? 'down' : k === 'arrowleft' ? 'left' : k === 'arrowright' ? 'right' : k === 'esc' ? 'escape' : k;
  // ? / ! 처럼 Shift 로 만드는 글자는 Shift 를 따지지 않는다
  const printable = key.length === 1 && !/[a-z0-9]/.test(key);
  if (!printable && e.shiftKey !== want.has('shift')) return false;
  return name === key || (key.length === 1 && e.code === `Key${key.toUpperCase()}`);
}

export type HotkeyOptions = {
  enabled?: boolean;
  /** 입력 칸에 글을 쓰는 중에도 받을지(기본: mod 가 들어간 조합만 받는다) */
  allowInInput?: boolean;
  /** 막고 나서 브라우저 기본 동작도 막을지(기본 켬) */
  preventDefault?: boolean;
};

/**
 * 키보드 단축키 — 'mod+k', 'shift+/', 'escape', 배열이면 그중 하나.
 * 글을 쓰는 중(input·textarea·contenteditable)에는 mod 조합이 아니면 무시한다. IME 조합 중에도 무시한다.
 */
export function useHotkey(combo: string | string[], handler: (e: KeyboardEvent) => void, { enabled = true, allowInInput, preventDefault = true }: HotkeyOptions = {}) {
  const fn = useRef(handler);
  fn.current = handler;
  const combos = Array.isArray(combo) ? combo : [combo];
  const keyStr = combos.join('|');
  useEffect(() => {
    if (!enabled) return;
    const mac = isMac();
    const on = (e: KeyboardEvent) => {
      if (e.isComposing || e.repeat) return;
      const c = combos.find((x) => hit(e, x, mac));
      if (!c) return;
      const typing = (e.target as Element | null)?.closest?.(TYPING);
      if (typing && !(allowInInput ?? /(^|\+)(mod|cmd|ctrl)\+/.test(c))) return;
      if (preventDefault) e.preventDefault();
      fn.current(e);
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keyStr, enabled, allowInInput, preventDefault]);
}
