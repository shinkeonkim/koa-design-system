// 토큰 대비 검사 — src/css/tokens.css 의 라이트(:root)·다크([data-theme='dark']) 값을 읽어 정해 둔 쌍의 WCAG 대비를 잰다.
//   npm run check:contrast        미달이 있으면 종료 코드 1
// 기준: 글자 4.5:1 (AA 본문), 조작 경계·아이콘 3:1 (WCAG 1.4.11). 새 토큰 쌍을 쓰면 PAIRS 에 더한다.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const css = readFileSync(join(import.meta.dirname, '..', 'src', 'css', 'tokens.css'), 'utf8');

function block(selectorRe) {
  const m = css.match(selectorRe);
  if (!m) throw new Error(`토큰 블록을 찾지 못했습니다: ${selectorRe}`);
  const start = css.indexOf('{', m.index) + 1;
  let depth = 1;
  let i = start;
  while (depth && i < css.length) {
    if (css[i] === '{') depth++;
    else if (css[i] === '}') depth--;
    i++;
  }
  const vars = {};
  for (const [, k, v] of css.slice(start, i - 1).matchAll(/--ds-([\w-]+):\s*(#[0-9a-fA-F]{6})\b/g)) vars[k] = v.toLowerCase();
  return vars;
}

const light = block(/^:root\s*\{/m);
const dark = { ...light, ...block(/^:root\[data-theme='dark'\]\s*\{/m) };

const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

const TEXT = 4.5;
const UI = 3;
const BGS = ['surface', 'bg', 'surface-2'];
const PAIRS = [
  ...['text', 'text-2', 'text-3', 'accent', 'success', 'warning', 'danger', 'info'].flatMap((f) => BGS.map((b) => [f, b, TEXT])),
  ...['1', '2', '3', '4', '5', '6'].flatMap((n) => BGS.map((b) => [`cat-${n}`, b, TEXT])),
  ['accent', 'accent-soft', TEXT],
  // 말풍선(글자색·바탕을 뒤집어 씀) · 터미널 코드 칸
  ['surface', 'text', TEXT],
  ['terminal-fg', 'terminal-bg', TEXT],
  ['terminal-muted', 'terminal-bg', TEXT],
  ['control-line', 'surface', 3],
  ['success', 'success-soft', TEXT],
  ['warning', 'warning-soft', TEXT],
  ['danger', 'danger-soft', TEXT],
  ['info', 'info-soft', TEXT],
  ['on-accent', 'accent', TEXT],
  ['on-danger', 'danger', TEXT],
  ['text-2', 'neutral-soft', TEXT],
  ['code-fg', 'code-bg', TEXT],
  ...BGS.map((b) => ['control-line', b, UI]),
];

let bad = 0;
const rows = [];
for (const [theme, t] of [
  ['light', light],
  ['dark', dark],
]) {
  for (const [fg, bg, min] of PAIRS) {
    if (!t[fg] || !t[bg]) {
      rows.push(`${theme.padEnd(5)}  ${`--ds-${fg} / --ds-${bg}`.padEnd(40)}  값 없음`);
      bad++;
      continue;
    }
    const r = ratio(t[fg], t[bg]);
    const ok = r >= min;
    if (!ok) bad++;
    if (!ok || process.argv.includes('--all')) rows.push(`${theme.padEnd(5)}  ${`--ds-${fg} / --ds-${bg}`.padEnd(40)}  ${r.toFixed(2).padStart(5)}  (기준 ${min})  ${ok ? '통과' : '미달'}`);
  }
}
console.log(rows.join('\n'));
console.log(`\n${PAIRS.length * 2}쌍 검사 · 미달 ${bad}건`);
process.exit(bad ? 1 : 0);
