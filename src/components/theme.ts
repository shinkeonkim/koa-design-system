// 테마 — <html data-theme> 만 바꾼다. 'system' 이면 속성을 지워 OS 설정(prefers-color-scheme)을 따른다.
export type ThemeMode = 'system' | 'light' | 'dark';

export function applyTheme(mode: ThemeMode, root: HTMLElement = document.documentElement): void {
  if (mode === 'system') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', mode);
}

/** 지금 실제로 보이는 테마 */
export function resolvedTheme(mode: ThemeMode): 'light' | 'dark' {
  if (mode !== 'system') return mode;
  return typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}
