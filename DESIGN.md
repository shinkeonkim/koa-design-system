# DESIGN.md — koa-design-system

개인 프로젝트용 디자인 시스템입니다. oh-my-webtoon 의 **토큰 → 기본 → 컴포넌트** 층 구조·규칙과
oh-my-blog 의 **Tailwind v4 `@theme`·모노 대문자 마이크로 라벨·인디고 강조**를 합쳐 새로 만들었습니다.
데스크톱 도구(세션 관제 등)처럼 정보가 빽빽한 화면을 1순위로 둡니다 — 본문 14px, 조작 높이 34/28/22px.

이 문서는 **무엇으로 그리는지**(토큰·컴포넌트)를, [UX.md](UX.md) 는 **어떻게 동작하고 무엇이라고 말하는지**(글쓰기·상태·피드백·위험한 동작·폼·화면 틀·키보드)를 정합니다.

```
src/css/tokens.css      1 토큰   — 색·간격·모서리·글자·그림자·층. 값은 여기서만
src/css/base.css        2 기본   — 태그 기본값 (@layer base)
src/css/components.css  3 컴포넌트 — ds-* 클래스, React 컴포넌트와 1:1 (@layer components)
src/css/tailwind.css    Tailwind v4 프리셋 — 토큰을 bg-surface, text-fg-3 … 로
src/components/*.tsx    React 컴포넌트 (모양의 API)
src/format.ts           시각·숫자·크기·걸린 시간 쓰는 법 (formatRelative …)
src/icons.tsx           선 아이콘 88개 (의존성 없음)
gallery/                살아 있는 목록 — npm run dev
scripts/                check-contrast(토큰 대비) · count-handmade(앱의 손수 만든 UI 세기)
```

## 규칙

1. 색·간격·모서리·글자 크기·층(z-index)은 **토큰**으로만 쓴다. 새 hex 값·`z-[숫자]`·`text-[0.6875rem]` 을 화면 코드에 쓰지 않는다.
2. 화면은 컴포넌트를 조합해서 만든다. 필요한 모양이 없으면 컴포넌트를 추가한다 —
   `components.css` 3절 + `src/components/*.tsx` + `gallery/main.tsx` 예시를 함께.
3. 다크 모드는 토큰만 바꿔서 처리한다. `<html data-theme="light|dark">`, 없으면 OS 설정(`applyTheme('system')`).
   토큰 다크 값은 두 곳(OS 다크 · `data-theme="dark"`)에 같이 적는다.
4. 색만으로 뜻을 전하지 않는다 — 배지·알림은 항상 글자(또는 아이콘)와 같이.
5. **대비** — 글자는 바탕에 4.5:1, 조작 요소의 경계(입력 칸 테두리·체크박스·꺼진 스위치)는 3:1 넘게.
   토큰을 바꾸면 `npm run check:contrast` 가 0건이어야 한다. 새 쌍을 쓰면 `scripts/check-contrast.mjs` 의 PAIRS 에 더한다.
6. 움직임은 색·투명도·transform 만(0.15s). `prefers-reduced-motion` 을 따른다. 이모지 아이콘 대신 `Icon`.
7. 컴포넌트 CSS 는 `@layer components` 안 — 같은 요소에 Tailwind 유틸리티를 주면 언제나 유틸리티가 이긴다.
8. 컴포넌트 props 는 **더하기만** 한다. 이름을 바꾸거나 빼면 소스를 그대로 쓰는 앱(my-draco)의 타입 검사가 바로 깨진다.

## 토큰

| 무리 | 토큰 | 쓰임 |
|---|---|---|
| 바탕 | `--ds-bg` `--ds-surface` `--ds-surface-2` `--ds-surface-3` | 화면 · 카드 · 옅은 면 · 더 옅은 면 |
| 글자 | `--ds-text` `--ds-text-2` `--ds-text-3` | 본문 · 보조 · 설명/힌트 (셋 다 4.5:1 넘음) |
| 선 | `--ds-line` `--ds-line-strong` · `--ds-control-line` | 구분선 · 버튼 테두리·올렸을 때 · **입력 칸·체크박스·스위치 테두리(3:1)** |
| 강조 | `--ds-accent` (+ `-strong` `-soft` `-line`, `--ds-on-accent`) | 누를 수 있는 것, 지금 고른 것, 초점 |
| 의미 | `success` `warning` `danger` `info` (+ `-soft` `-line`), `--ds-on-danger` | 끝남 · 입력 필요/주의 · 실패/지우기 · 알림. 위험 버튼 글자는 on-danger |
| 범주 | `--ds-cat-1..6` | 뜻 없는 구분(에이전트·라벨·차트 계열). 의미 색을 대신하지 않는다. 글자로 써도 4.5:1 |
| 덮개 | `--ds-overlay` · `--ds-overlay-soft` | 대화상자 뒤 · 서랍 뒤(뒤 화면이 보이게) |
| 터미널 | `--ds-terminal-bg` `-fg` `-muted` | 명령 출력·로그 칸(`CodeBlock tone="terminal"`) — 라이트·다크 모두 어두운 바탕 |
| 층 | `--ds-z-sticky 20` `-dropdown 30` `-drawer 40` `-dialog 50` `-toast 60` `-top 70` | 숫자를 직접 쓰지 않는다. 네이티브 `<dialog>` 는 맨 위 층이라 따로 필요 없다 |
| 간격 | `--ds-space-1..10` (4px 단위) | |
| 모서리 | `xs 4` `sm 6` `md 10` `lg 14` `pill` | 배지 xs·버튼 sm·카드 md·대화상자 lg |
| 글자 | `2xs 11` `xs 12` `sm 13` `md 14` `lg 16` `xl 20` `2xl 24` · `3xl 32` `4xl 48` | 11px 아래는 두지 않는다 — 10px 이 필요해 보이면 2xs + 굵기·색으로 위계를 준다. 3xl·4xl 은 표시용(곡 제목·결과 점수처럼 화면에 한두 번) — 본문·조작에는 쓰지 않는다 |
| 조작 높이 | `--ds-control-h 34` `-sm 28` `-xs 22` | 버튼·입력·셀렉트 md/sm/xs |

Tailwind 이름: `bg-bg` `bg-surface` `bg-surface-2` `text-fg` `text-fg-2` `text-fg-3` `border-line` `border-control-line`
`text-accent` `bg-accent-soft` `text-success` `bg-warning-soft` `text-on-danger` `text-cat-1` … `text-2xs` `rounded-md` `font-mono`.

**폭 기준** — 미디어 쿼리에는 `var()` 를 못 써서 숫자로 둔다. `720px` 아래: AppShell 사이드바가 아이콘만(56px), 화면 여백 16px.
휴대폰(`pointer: coarse`): 작은 누르는 곳(xs 버튼·세그먼트·링크 버튼·칩)을 보이는 크기는 그대로 두고 24px 넘게 넓힌다.

## 컴포넌트

| 컴포넌트 | 쓰임 |
|---|---|
| `Button` · `IconButton` | primary / secondary / soft / ghost / danger / danger-solid / **link**, md·sm·xs, `icon` `iconAfter` `loading` `block`, `tone`(accent·danger·muted — ghost·link 글자색). IconButton 은 `label` 필수, 켜고 끄면 `pressed` |
| `Chip` | 태그·필터·제안. `selected`(aria-pressed) · `onClick` · `onRemove`(x) · `count` · sm·xs · outline·soft·dashed |
| `Card` · `CardHeader` · `Panel` | 흰 면 + 1px 선. **Card 는 기본 여백이 없다** — `padded`(16px) 또는 여백 클래스. 몸통을 직접 그리면 Card + CardHeader(제목·설명·동작, 아래 선), 머리 + 여백 있는 몸통이면 Panel(`flush` 로 몸통 여백 빼기) |
| `List` · `ListItem` | 고를 수 있는 목록 줄 — 앞(아이콘)·제목·설명·뒤(배지·시각), `current`(aria-current), `onClick`→button · `href`→a, sm, `wrap`, List `divided` |
| `Alert` | info / success / warning / danger / neutral, 제목·본문·동작·닫기 |
| `Badge` · `Dot` · `Kbd` · `Label` | 상태 표시(soft·outline·solid, `dot` `pulse` `mono`), **`cat`(1~6) 범주 배지** — 뜻 없는 구분(난이도·라벨·계열), 키, 모노 마이크로 라벨. 누를 수 있으면 Badge 가 아니라 Chip |
| `Input` · `Textarea` · `Select` · `Field` | 폼 칸. label/hint/error 를 주면 Field 로 감싸고 `aria-describedby` 로 잇는다. Input·Select `size` md·sm·**xs**, Select `variant="ghost"`(테두리 없이 줄 안) · `inline`(내용 폭). Textarea `maxRows` 자동 높이 |
| `Checkbox` · `Switch` | 저장 버튼이 있으면 Checkbox, 바로 반영이면 Switch |
| `Range` | 범위 안의 값(음량·속도·지연 보정). 지금 값은 라벨 줄 오른쪽 `<output>`(`format`), `hint`. 맨 HTML 은 `.ds-range` + `style="--_pct: 40%"` 로 채운 부분을 그린다 |
| `Segmented` · `Tabs` | 값 고르기 · 화면 안 구역 바꾸기. Tabs: 아래 선, 개수 알약, `size="sm"`, `block`, **`orientation="vertical"`**(설정 화면 왼쪽 목록, ↑/↓), **`idPrefix` + `tabPanelProps()`** 로 내용 칸 연결 |
| `Stat` | 대시보드 숫자 칸(누르면 거르기 — `pressed`) |
| `Progress` · `Spinner` · `Skeleton` · `EmptyState` | 진행, 불러오는 중, 빈 상태(`compact` 카드 안 · **`inline`** 목록 자리 한 줄) |
| `Dialog` | 네이티브 `<dialog>` — 초점 가두기·Esc·배경 누르면 닫기. 제목·설명을 aria 로 잇는다. **`side="right"`** 서랍, **`dismissible={false}`** 처리 중 닫기 막기 |
| `ToastProvider` · `useToast` | 오른쪽 아래 알림. danger·warning 은 직접 닫을 때까지. 위험은 assertive, 나머지는 polite 영역. 대화상자가 떠 있으면 그 위에 보인다(버튼은 대화상자를 닫은 뒤 누른다) |
| `Table` | 모노 대문자 머리, 줄 누르기(Tab·Enter·Space 로도), `currentKey`, `label`, 불러오는 중·빈 상태 |
| `Menu` · `Combobox` | 펼침 메뉴(트리거는 `<Button>` 을 그대로, ↑↓ Home End Esc), 찾아 고르기(↑↓ Enter Esc, `aria-activedescendant`, `id`·`label`) |
| `AppShell` · `Sidebar` · `NavSection` · `NavItem` | 왼쪽 메뉴 + 본문. `collapsed` 로 아이콘만(720px 아래는 저절로) |
| `PageHeader` · `Page` · `DescriptionList` | 화면 제목·설명·동작, 본문 여백, 키-값 |
| `Tooltip` · `Truncate` | 말풍선(올리기·초점, Esc, 대화상자 위층, 겹치면 가장 안쪽 하나만) — 보충 설명만. Truncate 는 길면 말줄임하고 **잘렸을 때만** 전체를 말풍선으로(`lines` 여러 줄) |
| `Time` · `format*` | `<time>` + 상대 시각(30초마다 함께 갱신) + 말풍선 전체 시각. `formatRelative` `formatDate` `formatTime` `formatDateTime` `formatNumber` `formatPercent` `formatBytes` `formatDuration` |
| `CodeBlock` · `InlineCode` · `CopyButton` · `CopyValue` | 코드·로그 칸(`title`, 복사, `wrap`, `maxHeight`, `tone="terminal"`, `placeholder`), 글 사이 코드, 복사(1.5초 「복사했습니다」 + 읽어 주기), 경로·id(말줄임 + 복사) |
| `Disclosure` | 접고 펴는 칸 — `<details>` 대신(aria-expanded·region), `meta` 개수, `variant="plain"` |
| `FileDrop` | 파일 받기 — 끌어다 놓기 + 「파일 고르기」(키보드), `accept` 로 거르고 뺀 개수를 알린다, `compact` |
| `ResizeHandle` · `useStoredSize` | 두 칸 사이 경계 — 끌기, Tab + ←/→·Home·End, 두 번 누르기·Enter 로 기본값. 너비는 이 컴퓨터에 기억 |
| `Shortcut` · `useHotkey` · `formatShortcut` | 단축키 표시(맥 ⌘ / 그 밖 Ctrl), 등록(입력 중·한글 조합 중에는 무시) |
| `ConfirmProvider` · `useConfirm` · `ConfirmDialog` | 위험한 동작 확인 — 질문 제목, 동사 버튼, 기본 초점 「취소」, `requireText`, `onConfirm` 처리 중 잠금·오류 표시 |

## 고르는 법

| 이럴 때 | 쓴다 | 쓰지 않는다 |
|---|---|---|
| 글 사이·카드 안 「열기·더 보기·다시 시도」 | `Button variant="link"` | `<button className="text-accent underline">` |
| 툴바의 덜 중요한 동작 | `Button variant="ghost"` (아이콘만이면 `IconButton`) | link — 링크는 글 흐름 안에서만 |
| 고정·알림처럼 켜고 끄는 아이콘 | `IconButton pressed` | 색만 바꾼 아이콘 |
| 하나만 고르는 값(보기 방식·기간) | `Segmented` | Chip 여럿 |
| 범위 안의 숫자(음량·속도·지연) | `Range` | 맨 `<input type="range">` + `accent-color` |
| 뜻 없는 구분 배지(난이도·계열) | `Badge cat={n}` | 의미 색(success·danger)을 빌려 쓰기, 손수 hex |
| 여러 개를 켜고 끄는 필터·태그 | `Chip selected` / `onRemove` | Segmented |
| 화면 안 구역 바꾸기 | `Tabs` (왼쪽 목록이면 `orientation="vertical"`) | 손수 `role="tablist"`, Segmented |
| 목록에서 하나를 골라 옆에 열기 | `ListItem current` | `<button className="w-full text-left …">` |
| 열이 여럿인 목록 | `Table` | ListItem 여럿에 손수 칸 맞추기 |
| 결정을 받는 창 | `Dialog` | `fixed inset-0` 오버레이 |
| 기록·작업 목록을 옆에 펼치기 | `Dialog side="right"` | 손수 서랍 |
| 제목 있는 카드 | `Panel`, 몸통을 직접 그리면 `Card` + `CardHeader` | `flex justify-between` + 굵은 글자 |
| 목록 자리 「아직 … 없습니다」 | `EmptyState inline` | 회색 `<span>` |
| 줄 안에서 값만 바꾸는 셀렉트(모델·effort) | `Select size="xs" variant="ghost"` | 손수 `<select className=…>` |
| 「고르면 바로 하는」 셀렉트(세션 앉히기) | `Select value="" placeholder="…"` + onChange 에서 동작 | 손수 `<select>` |
| 아이콘 버튼 이름·못 누르는 이유·단축키 | `Tooltip` (아이콘 버튼은 `IconButton label` 로 충분) | 네이티브 `title=` |
| 칸보다 길 수 있는 이름·경로 | `Truncate` · 경로·id 는 `CopyValue` | `truncate` + `title=` |
| 목록·카드의 시각 | `<Time value={iso} />` | `toLocaleString`, 화면마다 「분 전」 계산 |
| 코드·명령 출력·로그 | `CodeBlock` (출력이면 `tone="terminal"`) | `<pre className="… font-mono …">` |
| 대부분은 안 봐도 되는 자세한 내용 | `Disclosure` | `<details>`, 손수 펼치기 버튼 |
| 되돌릴 수 없는 동작 | `useConfirm({ tone: 'danger' })` | `window.confirm`, 손수 확인 창 |
| 파일 첨부 | `FileDrop` | 손수 `onDragOver`·`onDrop` |
| 단축키 | `useHotkey` + 버튼 말풍선에 `Shortcut` | `window.addEventListener('keydown')` |

앱에 손수 만든 것이 얼마나 남았는지는 `npm run count:handmade -- <앱 src 폴더> [--list]` 로 센다.

## 접근성

- 버튼은 진짜 `<button type="button">`, 아이콘 버튼은 `aria-label`(= 툴팁) 필수.
- 초점은 전역 `:focus-visible` 강조 고리(`--ds-focus`). 표 줄·탭·세그먼트는 안쪽 고리.
- Segmented 는 `aria-pressed`, Tabs 는 `role=tab` + `aria-selected` (+ `aria-controls`), Switch 는 `role=switch`, Chip·IconButton 켜짐은 `aria-pressed`.
- 폼 칸의 설명·오류는 `aria-describedby`, 오류는 `aria-invalid`.
- Dialog 는 제목을 `aria-labelledby`, 설명을 `aria-describedby` 로 잇는다. 제목이 없으면 `label`.
- Menu 는 트리거에 `aria-haspopup`·`aria-expanded`, 키보드로 열면 첫 항목에 초점, 닫으면 트리거로 돌아온다.
- Combobox 는 `aria-activedescendant` 로 ↑↓ 강조 항목을 읽어 준다. 고른 값은 `aria-selected`.
- Table 의 누를 수 있는 줄은 Tab 으로 가고 Enter·Space 로 열린다. 고른 줄은 `aria-current`.
- 위험 Alert 는 `role=alert`, 나머지는 `role=status`. 위험 Toast 는 assertive, 나머지는 polite 영역.
- 점검: `npm run check:contrast` · 갤러리 화면 점검(README) 모두 0건이 기준.

## 게이밍 서브 레이어 (`gaming.css`)

- 선택 엔트리: `@import '@kokoa/koa-design-system/gaming.css';` (`styles.css` 뒤에 불러온다).
- `--ds-*` 기본 토큰 위에 아케이드 다크 글래스 토큰(`--gd-*`)과 `.gd-*` 프리미티브(`.gd-deck`, `.gd-chip`, `.gd-track-row`, `.gd-level-pill`, `.gd-eq`, `.gd-hud-pill`, `dialog.gd-stage-modal`, `.gd-stat-strip`, `.gd-progress`, `.gd-action-btn`, `.gd-keycap`, `.gd-tabs`, `.gd-section`, `.gd-bind-key`, `.gd-console-footer`)를 제공한다.
- 라이트·다크 테마 모두에서 HUD/오버레이 대비를 유지하며, 애니메이션은 `transform`만 쓰고 `prefers-reduced-motion: reduce`를 따른다.
