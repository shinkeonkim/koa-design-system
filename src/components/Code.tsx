import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from '../icons';
import { Button, IconButton, type ButtonSize, type ButtonVariant } from './Button';
import { cx } from './cx';
import { Tooltip } from './Tooltip';

/** 클립보드에 쓴다 — 권한이 없거나 오래된 환경이면 숨은 textarea 로 */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const t = document.createElement('textarea');
      t.value = text;
      t.setAttribute('readonly', '');
      t.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
      document.body.appendChild(t);
      t.select();
      const ok = document.execCommand('copy');
      t.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

export type CopyButtonProps = {
  /** 복사할 글 — 함수면 누를 때 구한다 */
  text: string | (() => string);
  /** 버튼 글자(기본 「복사」). iconOnly 면 말풍선·aria-label */
  label?: string;
  iconOnly?: boolean;
  size?: ButtonSize;
  variant?: ButtonVariant;
  onCopied?: (ok: boolean) => void;
  className?: string;
};

/** 복사 버튼 — 누르면 1.5초 동안 「복사했습니다」(체크)로 바뀌고 화면 읽기 프로그램에도 알린다 */
export function CopyButton({ text, label = '복사', iconOnly, size = 'sm', variant = 'ghost', onCopied, className }: CopyButtonProps) {
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);
  const run = async () => {
    const ok = await copyText(typeof text === 'function' ? text() : text);
    setState(ok ? 'ok' : 'fail');
    onCopied?.(ok);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('idle'), 1500);
  };
  const said = state === 'ok' ? '복사했습니다' : state === 'fail' ? '복사하지 못했습니다' : '';
  const icon = state === 'ok' ? 'check' : state === 'fail' ? 'alert-triangle' : 'copy';
  return (
    <span className={cx('ds-copy', state !== 'idle' && `ds-copy--${state}`, className)}>
      {iconOnly ? (
        <IconButton icon={icon} label={said || label} size={size} variant={variant} onClick={run} />
      ) : (
        <Button icon={icon} size={size} variant={variant} onClick={run}>
          {said || label}
        </Button>
      )}
      <span className="ds-sr-only" aria-live="polite">
        {said}
      </span>
    </span>
  );
}

export type CodeBlockProps = {
  /** 보일 글 — children 대신 */
  code?: string;
  children?: ReactNode;
  /** 머리에 보일 이름(파일 이름·명령) */
  title?: ReactNode;
  /** 복사 버튼(기본 켬, code 가 있을 때) */
  copy?: boolean;
  /** 긴 줄을 접기(기본: 가로 스크롤) */
  wrap?: boolean;
  /** 최대 높이(px) — 넘으면 세로 스크롤 */
  maxHeight?: number;
  /** terminal: 어두운 바탕(명령 출력·로그) */
  tone?: 'default' | 'terminal';
  /** 아직 내용이 없을 때 — 「(아직 출력이 없습니다)」 */
  placeholder?: ReactNode;
  className?: string;
};

/** 코드·명령 출력·로그 칸 — 고정폭, 스크롤 칸은 Tab 으로 가서 키로 굴린다 */
export function CodeBlock({ code, children, title, copy = true, wrap, maxHeight, tone = 'default', placeholder, className }: CodeBlockProps) {
  const body = code ?? children;
  const empty = body === undefined || body === null || body === '';
  const canCopy = copy && typeof code === 'string' && code !== '';
  return (
    <div className={cx('ds-code', tone === 'terminal' && 'ds-code--terminal', wrap && 'ds-code--wrap', className)}>
      {(title || canCopy) && (
        <div className="ds-code__head">
          {title ? (
            <span className="ds-code__title">
              <Icon name={tone === 'terminal' ? 'terminal' : 'file-code'} size={13} />
              {title}
            </span>
          ) : (
            <span />
          )}
          {canCopy && <CopyButton text={code} iconOnly size="xs" />}
        </div>
      )}
      <pre className="ds-code__pre" tabIndex={0} style={maxHeight ? { maxHeight } : undefined}>
        {empty ? <span className="ds-code__placeholder">{placeholder ?? '(비어 있습니다)'}</span> : body}
      </pre>
    </div>
  );
}

/** 글 사이의 짧은 코드 — `npm run dev` */
export function InlineCode({ children, className }: { children: ReactNode; className?: string }) {
  return <code className={cx('ds-inline-code', className)}>{children}</code>;
}

/** 줄 끝에 붙는 복사 가능한 값(경로·id) — 말줄임 + 복사 */
export function CopyValue({ value, display, className }: { value: string; display?: ReactNode; className?: string }) {
  return (
    <span className={cx('ds-copy-value', className)}>
      <Tooltip content={value} describe={false} when={(el) => el.scrollWidth > el.clientWidth + 1}>
        <code className="ds-copy-value__text">{display ?? value}</code>
      </Tooltip>
      <CopyButton text={value} iconOnly size="xs" label={`${value} 복사`} />
    </span>
  );
}
