import { useEffect, useState } from 'react';
import { formatDate, formatDateTime, formatRelative, formatTime, type DateInput } from '../format';
import { cx } from './cx';
import { Tooltip } from './Tooltip';

const listeners = new Set<() => void>();
let ticker: ReturnType<typeof setInterval> | undefined;

/** 30초마다 바뀌는 지금 시각 — 상대 시각 여러 개가 타이머 하나를 같이 쓴다 */
export function useNow(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const tick = () => setNow(Date.now());
    listeners.add(tick);
    if (!ticker) ticker = setInterval(() => listeners.forEach((l) => l()), 30_000);
    return () => {
      listeners.delete(tick);
      if (!listeners.size && ticker) {
        clearInterval(ticker);
        ticker = undefined;
      }
    };
  }, []);
  return now;
}

export type TimeProps = {
  value: DateInput;
  /** relative(기본): 「3분 전」 · date: 「3월 5일」 · time: 「14:05」 · datetime: 전체 */
  format?: 'relative' | 'date' | 'time' | 'datetime';
  /** 말풍선에 전체 시각(기본 켬, datetime 이면 끔) */
  tooltip?: boolean;
  fallback?: string;
  className?: string;
};

/** <time> 으로 시각을 쓴다 — 기계가 읽는 dateTime, 말풍선에 전체 시각, 상대 시각은 저절로 갱신 */
export function Time({ value, format = 'relative', tooltip = format !== 'datetime', fallback = '-', className }: TimeProps) {
  const now = useNow();
  const d = value === null || value === undefined || value === '' ? null : new Date(value);
  if (!d || Number.isNaN(d.getTime())) return <span className={cx('ds-time', className)}>{fallback}</span>;
  const text = format === 'relative' ? formatRelative(d, now) : format === 'date' ? formatDate(d, { year: d.getFullYear() !== new Date(now).getFullYear() }) : format === 'time' ? formatTime(d) : formatDateTime(d);
  const el = (
    <time dateTime={d.toISOString()} className={cx('ds-time', className)} tabIndex={tooltip ? 0 : undefined}>
      {text}
    </time>
  );
  return tooltip ? <Tooltip content={formatDateTime(d, { seconds: true })}>{el}</Tooltip> : el;
}
