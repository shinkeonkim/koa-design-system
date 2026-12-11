import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from './Button';
import { Dialog } from './Dialog';
import { Input } from './Form';

export type ConfirmOptions = {
  /** 무엇을 할지 — 「세션 3개를 지울까요?」 */
  title: ReactNode;
  /** 무엇이 일어나는지·되돌릴 수 있는지 — 「작업 폴더는 남고 기록만 지웁니다」 */
  description?: ReactNode;
  /** 확인 버튼 — 동사로 「지우기」. 「확인」·「예」는 쓰지 않는다 */
  confirmLabel?: string;
  cancelLabel?: string;
  /** danger: 되돌릴 수 없는 일(빨간 버튼) */
  tone?: 'accent' | 'danger';
  /** 이 글을 똑같이 입력해야 확인이 켜진다 — 큰 범위를 지울 때(레포 이름·개수) */
  requireText?: string;
  /** 확인을 누르면 부를 일 — 도는 동안 버튼이 「처리 중」이고 창은 닫히지 않는다. 실패하면 창에 오류를 보인다 */
  onConfirm?: () => Promise<void> | void;
};

export type ConfirmDialogProps = ConfirmOptions & { open: boolean; onClose: (ok: boolean) => void };

/** 확인 창 — 위험하거나 되돌리기 어려운 일 바로 전에. 기본 초점은 「취소」 */
export function ConfirmDialog({ open, onClose, title, description, confirmLabel = '계속', cancelLabel = '취소', tone = 'accent', requireText, onConfirm }: ConfirmDialogProps) {
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  // 열리면 「취소」에 초점 — 실수로 Enter 를 눌러도 위험한 일이 일어나지 않게(dialog 는 첫 요소인 x 에 초점을 주므로 옮긴다)
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => (requireText ? null : cancel.current?.focus()), 0);
    return () => clearTimeout(t);
  }, [open, requireText]);
  const close = (ok: boolean) => {
    setTyped('');
    setError(null);
    onClose(ok);
  };
  const ready = !requireText || typed.trim() === requireText;
  const go = async () => {
    if (!ready || busy) return;
    if (!onConfirm) return close(true);
    setBusy(true);
    setError(null);
    try {
      await onConfirm();
      setBusy(false);
      close(true);
    } catch (e) {
      setBusy(false);
      setError(e instanceof Error ? e.message : String(e));
    }
  };
  return (
    <Dialog
      open={open}
      onClose={() => close(false)}
      title={title}
      description={description}
      dismissible={!busy}
      footer={
        <>
          <Button ref={cancel} variant="secondary" onClick={() => close(false)} disabled={busy}>
            {cancelLabel}
          </Button>
          <Button variant={tone === 'danger' ? 'danger-solid' : 'primary'} onClick={go} disabled={!ready} loading={busy}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      {requireText && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            go();
          }}
        >
          <Input label={`확인하려면 「${requireText}」를 입력하세요`} value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" spellCheck={false} />
        </form>
      )}
      {error && (
        <p role="alert" className="ds-confirm__error">
          {error}
        </p>
      )}
    </Dialog>
  );
}

type Pending = ConfirmOptions & { resolve: (ok: boolean) => void };
const Ctx = createContext<((o: ConfirmOptions) => Promise<boolean>) | null>(null);

/** 앱 맨 위에 한 번 — useConfirm 이 이 창 하나를 같이 쓴다 */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [cur, setCur] = useState<Pending | null>(null);
  const q = useRef<Pending[]>([]);
  const ask = useCallback(
    (o: ConfirmOptions) =>
      new Promise<boolean>((resolve) => {
        const p = { ...o, resolve };
        setCur((c) => {
          if (c) {
            q.current.push(p);
            return c;
          }
          return p;
        });
      }),
    [],
  );
  return (
    <Ctx.Provider value={ask}>
      {children}
      {cur && (
        <ConfirmDialog
          {...cur}
          open
          onClose={(ok) => {
            cur.resolve(ok);
            setCur(q.current.shift() ?? null);
          }}
        />
      )}
    </Ctx.Provider>
  );
}

/** const confirm = useConfirm(); if (await confirm({ title: '지울까요?', tone: 'danger', confirmLabel: '지우기' })) … */
export function useConfirm() {
  const ask = useContext(Ctx);
  if (!ask) throw new Error('useConfirm 은 <ConfirmProvider> 안에서만 쓸 수 있습니다');
  return ask;
}
