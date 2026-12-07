# DESIGN.md — my-design-system

개인 프로젝트용 디자인 시스템입니다. oh-my-webtoon 의 **토큰 → 기본 → 컴포넌트** 층 구조·규칙과
oh-my-blog 의 **Tailwind v4 `@theme`·모노 대문자 마이크로 라벨·인디고 강조**를 합쳐 새로 만들었습니다.
데스크톱 도구(세션 관제 등)처럼 정보가 빽빽한 화면을 1순위로 둡니다 — 본문 14px, 조작 높이 34/28/22px.

```
src/css/tokens.css      1 토큰   — 색·간격·모서리·글자·그림자. 값은 여기서만
src/css/base.css        2 기본   — 태그 기본값 (@layer base)
src/css/components.css  3 컴포넌트 — ds-* 클래스, React 컴포넌트와 1:1 (@layer components)
src/css/tailwind.css    Tailwind v4 프리셋 — 토큰을 bg-surface, text-fg-3 … 로
src/components/*.tsx    React 컴포넌트 (모양의 API)
src/icons.tsx           선 아이콘 88개 (의존성 없음)
gallery/                살아 있는 목록 — npm run dev
```

## 규칙

1. 색·간격·모서리·글자 크기는 **토큰**으로만 쓴다. 새 hex 값을 화면 코드에 쓰지 않는다.
2. 화면은 컴포넌트를 조합해서 만든다. 필요한 모양이 없으면 컴포넌트를 추가한다 —
   `components.css` 3절 + `src/components/*.tsx` + `gallery/main.tsx` 예시를 함께.
3. 다크 모드는 토큰만 바꿔서 처리한다. `<html data-theme="light|dark">`, 없으면 OS 설정(`applyTheme('system')`).
4. 색만으로 뜻을 전하지 않는다 — 배지·알림은 항상 글자(또는 아이콘)와 같이.
5. 움직임은 색·투명도 전환만(0.15s). `prefers-reduced-motion` 을 따른다. 이모지 아이콘 대신 `Icon`.
6. 컴포넌트 CSS 는 `@layer components` 안 — 같은 요소에 Tailwind 유틸리티를 주면 언제나 유틸리티가 이긴다.

## 토큰

| 무리 | 토큰 | 쓰임 |
|---|---|---|
| 바탕 | `--ds-bg` `--ds-surface` `--ds-surface-2` `--ds-surface-3` | 화면 · 카드 · 옅은 면 · 더 옅은 면 |
| 글자 | `--ds-text` `--ds-text-2` `--ds-text-3` | 본문 · 보조 · 설명/비활성 |
| 선 | `--ds-line` `--ds-line-strong` | 구분선 · 입력칸·올렸을 때 |
| 강조 | `--ds-accent` (+ `-strong` `-soft` `-line`, `--ds-on-accent`) | 누를 수 있는 것, 지금 고른 것, 초점 |
| 의미 | `success` `warning` `danger` `info` (+ `-soft` `-line`) | 끝남 · 입력 필요/주의 · 실패/지우기 · 알림 |
| 간격 | `--ds-space-1..10` (4px 단위) | |
| 모서리 | `xs 4` `sm 6` `md 10` `lg 14` `pill` | 배지 xs·버튼 sm·카드 md·대화상자 lg |
| 글자 | `2xs 11` `xs 12` `sm 13` `md 14` `lg 16` `xl 20` `2xl 24` | |

Tailwind 이름: `bg-bg` `bg-surface` `bg-surface-2` `text-fg` `text-fg-2` `text-fg-3` `border-line`
`text-accent` `bg-accent-soft` `text-success` `bg-warning-soft` … `text-2xs` `rounded-md` `font-mono`.

## 컴포넌트

| 컴포넌트 | 쓰임 |
|---|---|
| `Button` · `IconButton` | primary / secondary / soft / ghost / danger / danger-solid, md·sm·xs, `icon`, `loading` |
| `Card` · `Panel` | 흰 면 + 1px 선. **Card 는 기본 여백이 없다** — 내용을 바로 넣으면 `padded`(16px)를 켜거나 여백 클래스를 준다(여백 없이는 글이 선에 붙는다). 제목이 있으면 Panel: 머리(제목·설명·동작) + 몸통(여백 있음), 몸통 여백을 빼려면 `flush` |
| `Alert` | info / success / warning / danger / neutral, 제목·본문·동작·닫기 |
| `Badge` · `Dot` · `Kbd` · `Label` | 상태 표시(soft·outline·solid, `dot` `pulse` `mono`), 키, 모노 마이크로 라벨 |
| `Input` · `Textarea` · `Select` · `Field` | 폼 칸. label/hint/error 를 주면 Field 로 감싼다. Textarea `maxRows` 자동 높이 |
| `Checkbox` · `Switch` | 저장 버튼이 있으면 Checkbox, 바로 반영이면 Switch |
| `Segmented` · `Tabs` | 값 고르기(필터·보기 방식·테마, 개수 표시) · 화면 안 구역 바꾸기(아래 선, 개수 알약, `size="sm"` 좁은 칸, `block` 너비 나눔, ←/→ 키). 구역을 바꾸면 Tabs, 같은 구역에서 값만 바꾸면 Segmented. 둘 다 세로 flex 안에서 줄어들지 않는다 |
| `Stat` | 대시보드 숫자 칸(누르면 거르기 — `pressed`) |
| `Progress` · `Spinner` · `Skeleton` · `EmptyState` | 진행, 불러오는 중, 빈 상태 |
| `Dialog` | 네이티브 `<dialog>` — 초점 가두기·Esc·배경 누르면 닫기 |
| `ToastProvider` · `useToast` | 오른쪽 아래 알림. danger·warning 은 직접 닫을 때까지 |
| `Table` | 모노 대문자 머리, 줄 누르기, 불러오는 중·빈 상태 |
| `Menu` · `Combobox` | `<details>` 펼침 메뉴, 찾아 고르기(↑↓ Enter Esc) |
| `AppShell` · `Sidebar` · `NavSection` · `NavItem` | 왼쪽 메뉴 + 본문. `collapsed` 로 아이콘만 |
| `PageHeader` · `Page` · `DescriptionList` | 화면 제목·설명·동작, 본문 여백, 키-값 |

## 접근성

- 버튼은 진짜 `<button type="button">`, 아이콘 버튼은 `aria-label`(= 툴팁) 필수.
- 초점은 전역 `:focus-visible` 강조 고리(`--ds-focus`).
- Segmented 는 `aria-pressed`, Tabs 는 `role=tab` + `aria-selected`, Switch 는 `role=switch`.
- 위험 Alert·Toast 는 `role=alert`, 나머지는 `role=status`.
