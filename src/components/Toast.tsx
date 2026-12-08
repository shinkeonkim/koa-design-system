import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { Icon, type IconName } from '../icons';
import { IconButton } from './Button';
import { cx } from './cx';

export type ToastTone = 'info' | 'success' | 'warning' | 'danger';
export type ToastInput = { title: ReactNode; body?: ReactNode; tone?: ToastTone; actions?: ReactNode; /** ms, 0 이면 직접 닫을 때까지 */ duration?: number };
type ToastItem = ToastInput & { id: number };
type ToastApi = { show: (t: ToastInput) => number; dismiss: (id: number) => void };

const Ctx = createContext<ToastApi | null>(null);
const TOAST_ICON: Record<ToastTone, IconName> = { info: 'info', success: 'check-circle', warning: 'alert-triangle', danger: 'alert-triangle' };

/** 오른쪽 아래 토스트 — 위험·경고는 직접 닫을 때까지 남는다 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const seq = useRef(0);
  const dismiss = useCallback((id: number) => setItems((xs) => xs.filter((x) => x.id !== id)), []);
  const show = useCallback(
    (t: ToastInput) => {
      const id = ++seq.current;
      setItems((xs) => [...xs.slice(-4), { ...t, id }]);
      const ms = t.duration ?? (t.tone === 'danger' || t.tone === 'warning' ? 0 : 4500);
      if (ms > 0) setTimeout(() => dismiss(id), ms);
      return id;
    },
    [dismiss],
  );
  const api = useMemo(() => ({ show, dismiss }), [show, dismiss]);
  const render = (t: ToastItem) => {
    const tone = t.tone ?? 'info';
    return (
      <div key={t.id} className={cx('ds-toast', tone !== 'info' && `ds-toast--${tone}`)}>
        <Icon name={TOAST_ICON[tone]} className="ds-toast__icon" size={16} />
        <div className="ds-toast__content">
          <div className="ds-toast__title">{t.title}</div>
          {t.body && <div className="ds-toast__body">{t.body}</div>}
          {t.actions && <div className="ds-toast__actions">{t.actions}</div>}
        </div>
        <IconButton icon="x" label="닫기" size="xs" onClick={() => dismiss(t.id)} />
      </div>
    );
  };
  return (
    <Ctx.Provider value={api}>
      {children}
      {/* 위험은 assertive(바로 읽음), 나머지는 polite — 한 영역에 섞으면 겹쳐 두 번 읽히거나 위험이 밀린다 */}
      <div className="ds-toast-region">
        <div className="ds-toast-region__live" aria-live="assertive" aria-atomic="false">
          {items.filter((t) => t.tone === 'danger').map(render)}
        </div>
        <div className="ds-toast-region__live" aria-live="polite" aria-atomic="false">
          {items.filter((t) => t.tone !== 'danger').map(render)}
        </div>
      </div>
    </Ctx.Provider>
  );
}

export function useToast(): ToastApi {
  const v = useContext(Ctx);
  if (!v) throw new Error('useToast 는 ToastProvider 안에서만 쓸 수 있습니다');
  return v;
}
