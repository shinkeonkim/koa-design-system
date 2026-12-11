// 손수 만든 UI 세기 — 이 디자인 시스템을 쓰는 앱 폴더에서 컴포넌트 대신 직접 만든 것을 유형별로 센다.
//   node scripts/count-handmade.mjs ../my-draco/src/renderer/src [--list]
// 숫자는 「어떤 컴포넌트가 빠졌나 / 얼마나 옮겼나」를 보는 지표다 — 0 이 목표는 아니다(예외가 있는 곳은 그대로 둔다).
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = process.argv[2];
if (!root) {
  console.error('사용법: node scripts/count-handmade.mjs <앱 src 폴더> [--list]');
  process.exit(2);
}
const list = process.argv.includes('--list');
const walk = (d) =>
  readdirSync(d, { withFileTypes: true }).flatMap((e) =>
    e.name === 'node_modules' ? [] : e.isDirectory() ? walk(join(d, e.name)) : /\.(tsx|jsx)$/.test(e.name) ? [join(d, e.name)] : [],
  );

// 태그 하나의 여는 부분(속성)을 잘라 낸다 — 여러 줄·화살표 함수 안의 > 를 건너뛰려고 중괄호 깊이를 센다
function openTag(s, at) {
  let depth = 0;
  for (let i = at; i < s.length && i < at + 2000; i++) {
    const c = s[i];
    if (c === '{') depth++;
    else if (c === '}') depth--;
    else if (c === '>' && depth === 0) return s.slice(at, i + 1);
  }
  return s.slice(at, at + 2000);
}

const RULES = [
  ['link-button', '링크형 글자 버튼 → <Button variant="link">', /<button\b/g, (t) => /underline/.test(t)],
  ['icon-button', '아이콘만 있는 버튼 → <IconButton>', /<button\b/g, (t) => /aria-label=/.test(t) && !/underline|text-left|w-full/.test(t)],
  ['list-row', '고르는 목록 줄 → <ListItem>', /<button\b/g, (t) => /text-left/.test(t) && /(w-full|hover:bg-surface-2|bg-accent-soft)/.test(t) && !/underline/.test(t)],
  ['chip', '칩·필터 알약 → <Chip>', /<button\b/g, (t) => /rounded-(full|pill)/.test(t) && /px-2/.test(t) && !/fixed/.test(t)],
  ['select', '손수 <select> → <Select>', /<select\b/g, () => true],
  ['input', '손수 <input>(체크박스 제외) → <Input>', /<input\b/g, (t) => !/type=["']?(checkbox|radio|file|hidden|range)/.test(t)],
  ['overlay', '손수 오버레이 (fixed inset-0) → <Dialog side>', /className=[{"`][^>]*fixed inset-0/g, () => true],
  ['tablist', '손수 탭(role=tablist) → <Tabs>', /role="tablist"/g, () => true],
  ['z-index', '임의 z-index (z-[n]) → --ds-z-*', /\bz-\[\d+\]/g, () => true],
  ['font-size', '임의 글자 크기 (text-[…rem|px]) → 글자 토큰', /\btext-\[[\d.]+(rem|px)\]/g, () => true],
  ['raw-color', '직접 색값 (#hex·rgba) → 토큰', /(#[0-9a-fA-F]{6}\b|rgba?\(\d)/g, () => true],
  // UX.md — 같은 일은 같은 모양
  // HTML 태그(소문자)의 title 만 — Dialog·ListItem·Panel 의 title prop 은 제목이라 빼고, IconButton 은 label 이 말풍선
  ['title-tooltip', '네이티브 title= 말풍선 → <Tooltip>·<Truncate>', /<[a-z][a-z0-9]*\b/g, (t) => /\stitle=[{"]/.test(t)],
  ['pre-block', '손수 <pre> 코드 칸 → <CodeBlock>', /<pre\b/g, () => true],
  ['clipboard', '직접 클립보드 → <CopyButton>·copyText', /navigator\.clipboard/g, () => true],
  ['date-format', '직접 날짜·시각 포맷 → <Time>·formatRelative', /toLocale(Date|Time)?String\(|Intl\.(DateTimeFormat|RelativeTimeFormat)/g, () => true],
  ['details', '<details> 접기 → <Disclosure>', /<details\b/g, () => true],
  ['keydown', '직접 단축키 등록 → useHotkey', /addEventListener\(['"]keydown/g, () => true],
  ['window-confirm', 'window.confirm → useConfirm', /\bwindow\.confirm\(|(?<![.\w])confirm\(['"`]/g, () => true],
];

const counts = Object.fromEntries(RULES.map(([k]) => [k, []]));
for (const f of walk(root)) {
  const s = readFileSync(f, 'utf8');
  for (const [key, , re, test] of RULES) {
    for (const m of s.matchAll(re)) {
      const tag = m[0].startsWith('<') ? openTag(s, m.index) : m[0];
      if (!test(tag)) continue;
      counts[key].push(`${relative(root, f)}:${s.slice(0, m.index).split('\n').length}`);
    }
  }
}
for (const [key, label] of RULES) {
  console.log(`${String(counts[key].length).padStart(4)}  ${label}`);
  if (list) for (const at of counts[key]) console.log(`        ${at}`);
}
