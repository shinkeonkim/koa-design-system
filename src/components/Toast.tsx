import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Icon, type IconName } from '../icons';
import { IconButton } from './Button';
import { cx } from './cx';

export type ToastTone = 'info' | 'success' | 'warning' | 'danger';
export type ToastInput = { title: ReactNode; body?: ReactNode; tone?: ToastTone; actions?: ReactNode; /** ms, 0 이면 직접 닫을 때까지 */ duration?: number };
type ToastItem = ToastInput & { id: number };
type ToastApi = { show: (t: ToastInput) => number; dismiss: (id: number) => void };

const Ctx = createContext<ToastApi | null>(null);
const TOAST_ICON: Record<ToastTone, IconName> = { info: 'info', success: 'check-circle', warning: 'alert-triangle', danger: 'alert-triangle' };

/** 오른쪽 아래 토스트 — 위험·경고는 직접 닫을 때까지 남는다. 대화상자가 떠 있어도 그 위에 보인다 */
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
  // 네이티브 <dialog> 는 z-index 와 상관없이 맨 위층(top layer)이라 토스트를 덮는다 — 새 토스트가 뜰 때 대화상자가 열려 있으면
  // popover 로 같은 층에 올린다. 대화상자가 떠 있는 동안 바깥은 inert 라 보이기만 하고, 닫은 뒤 누를 수 있다
  const region = useRef<HTMLDivElement>(null);
  const count = items.length;
  const last = items[count - 1]?.id;
  useLayoutEffect(() => {
    const el = region.current;
    if (!el?.showPopover) return;
    const raised = el.hasAttribute('popover');
    if (last !== undefined && document.querySelector('dialog:modal')) {
      if (raised) el.hidePopover();
      el.setAttribute('popover', 'manual');
      el.showPopover();
    } else if (raised && !count) el.removeAttribute('popover');
    // 새 토스트가 왔을 때·다 사라졌을 때만
  }, [last, count === 0]); // eslint-disable-line react-hooks/exhaustive-deps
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
      <div ref={region} className="ds-toast-region">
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
