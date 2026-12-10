// 시각·숫자·크기·걸린 시간을 화면에 쓰는 한 가지 방법 — 앱마다 toLocaleString 을 직접 부르지 않는다.
// 규칙(UX.md 「숫자와 시각」): 최근은 상대(「3분 전」), 일주일 넘으면 날짜, 말풍선·<time> 에 전체 시각.

export type DateInput = Date | string | number | null | undefined;

const toDate = (v: DateInput): Date | null => {
  if (v === null || v === undefined || v === '') return null;
  const d = v instanceof Date ? v : new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
};

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * 상대 시각 — 방금 · 3분 전 · 2시간 전 · 어제 · 4일 전 · 3월 5일 · 2025. 3. 5.
 * 앞날이면 「5분 후」. 값이 없으면 fallback(기본 「-」).
 */
export function formatRelative(value: DateInput, now: number | Date = Date.now(), fallback = '-'): string {
  const d = toDate(value);
  if (!d) return fallback;
  const n = typeof now === 'number' ? now : now.getTime();
  const diff = Math.round((n - d.getTime()) / 1000);
  const s = Math.abs(diff);
  const suf = diff >= 0 ? '전' : '후';
  if (s < 45) return diff >= 0 ? '방금' : '곧';
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))}분 ${suf}`;
  if (s < 86400) return `${Math.floor(s / 3600)}시간 ${suf}`;
  const today = new Date(n);
  today.setHours(0, 0, 0, 0);
  const day = new Date(d);
  day.setHours(0, 0, 0, 0);
  const days = Math.round((today.getTime() - day.getTime()) / 86400000);
  if (days === 1) return '어제';
  if (days === -1) return '내일';
  if (Math.abs(days) < 7) return `${Math.abs(days)}일 ${suf}`;
  return formatDate(d, { year: d.getFullYear() !== today.getFullYear() });
}

/** 날짜 — 「3월 5일」, year 면 「2025. 3. 5.」 */
export function formatDate(value: DateInput, opts: { year?: boolean; weekday?: boolean } = {}, fallback = '-'): string {
  const d = toDate(value);
  if (!d) return fallback;
  const w = opts.weekday ? ` (${'일월화수목금토'[d.getDay()]})` : '';
  return opts.year ? `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.${w}` : `${d.getMonth() + 1}월 ${d.getDate()}일${w}`;
}

/** 시각 — 「14:05」, seconds 면 「14:05:09」 (24시간제) */
export function formatTime(value: DateInput, opts: { seconds?: boolean } = {}, fallback = '-'): string {
  const d = toDate(value);
  if (!d) return fallback;
  return `${pad(d.getHours())}:${pad(d.getMinutes())}${opts.seconds ? `:${pad(d.getSeconds())}` : ''}`;
}

/** 날짜와 시각 — 「2026. 12. 10. 14:05」 (말풍선·로그·<time> 에 쓰는 전체 표기) */
export function formatDateTime(value: DateInput, opts: { seconds?: boolean } = {}, fallback = '-'): string {
  const d = toDate(value);
  if (!d) return fallback;
  return `${formatDate(d, { year: true })} ${formatTime(d, opts)}`;
}

/** 수 — 1,234 · compact 면 1.2만 · 3.4억. digits 는 소수 자리(기본 0, compact 는 1) */
export function formatNumber(n: number | null | undefined, opts: { compact?: boolean; digits?: number } = {}, fallback = '-'): string {
  if (n === null || n === undefined || Number.isNaN(n)) return fallback;
  if (opts.compact) {
    const a = Math.abs(n);
    const unit = a >= 1e8 ? ([1e8, '억'] as const) : a >= 1e4 ? ([1e4, '만'] as const) : a >= 1e3 ? ([1e3, '천'] as const) : null;
    if (unit) return `${trim((n / unit[0]).toFixed(opts.digits ?? 1))}${unit[1]}`;
  }
  return n.toLocaleString('ko-KR', { maximumFractionDigits: opts.digits ?? 0, minimumFractionDigits: 0 });
}

/** 비율 — 0.423 → 「42%」 (digits 로 소수 자리) */
export function formatPercent(ratio: number | null | undefined, digits = 0, fallback = '-'): string {
  if (ratio === null || ratio === undefined || Number.isNaN(ratio)) return fallback;
  return `${trim((ratio * 100).toFixed(digits))}%`;
}

/** 크기 — 「812 B」 · 「1.2 KB」 · 「3.4 MB」 (1024 단위) */
export function formatBytes(bytes: number | null | undefined, fallback = '-'): string {
  if (bytes === null || bytes === undefined || Number.isNaN(bytes)) return fallback;
  const u = ['B', 'KB', 'MB', 'GB', 'TB'];
  let v = Math.abs(bytes);
  let i = 0;
  while (v >= 1024 && i < u.length - 1) {
    v /= 1024;
    i++;
  }
  return `${bytes < 0 ? '-' : ''}${i === 0 ? v : trim(v.toFixed(v < 10 ? 1 : 0))} ${u[i]}`;
}

/** 걸린 시간 — 「0.4초」 · 「12초」 · 「3분 5초」 · 「2시간 10분」 · 「3일 4시간」 */
export function formatDuration(ms: number | null | undefined, fallback = '-'): string {
  if (ms === null || ms === undefined || Number.isNaN(ms) || ms < 0) return fallback;
  if (ms < 10_000) return `${trim((ms / 1000).toFixed(1))}초`;
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}초`;
  const m = Math.floor(s / 60);
  if (m < 60) return s % 60 ? `${m}분 ${s % 60}초` : `${m}분`;
  const h = Math.floor(m / 60);
  if (h < 24) return m % 60 ? `${h}시간 ${m % 60}분` : `${h}시간`;
  const d = Math.floor(h / 24);
  return h % 24 ? `${d}일 ${h % 24}시간` : `${d}일`;
}

const trim = (s: string) => (s.includes('.') ? s.replace(/\.?0+$/, '') : s);
