# koa-design-system

개인 프로젝트용 디자인 시스템 — 토큰 · 기본 스타일 · React 컴포넌트 · Tailwind v4 프리셋 · 아이콘.
규칙과 토큰 표는 [DESIGN.md](DESIGN.md).

## 쓰기

```bash
npm install @kokoa/koa-design-system
```

```css
/* Tailwind v4 */
@import 'tailwindcss';
@import '@kokoa/koa-design-system/tailwind.css';
@import '@kokoa/koa-design-system/styles.css';

/* 게임/아케이드 서브 레이어(선택) */
@import '@kokoa/koa-design-system/gaming.css';
```

```tsx
import { Button, Panel, ToastProvider, applyTheme } from '@kokoa/koa-design-system';
applyTheme('system'); // 'light' | 'dark'
```

## 배포용 패키지 생성

```bash
npm run build:package
npm pack ./dist-package
```

패키지 이름은 `@kokoa/koa-design-system`이다. 로컬 설치 검증에는 생성한 tarball을 사용한다. React 컴포넌트는 패키지 루트에서, 서버에서 사용하는 포맷 함수는 `/format`에서 가져온다.

기존 앱의 전역 스타일을 유지하려면 `/tokens.css`와 `/components.css`를 가져온다. `/styles.css`는 전역 기본 스타일을 포함한다. 다크 테마 토큰의 기준은 `data-theme` 속성이다.

배포 디렉터리는 npmjs.org 공개 패키지 설정을 포함한다.

## 개발

```bash
npm install
npm run dev              # 갤러리 http://localhost:5390
npm run typecheck
npm run check:contrast   # 토큰 대비 — 글자 4.5:1 · 조작 경계 3:1, 0건이 기준
npm run count:handmade -- ../my-draco/src/renderer/src --list   # 앱에 손수 만든 UI 가 얼마나 남았나
```

화면 점검(초점 표시·휴대폰 24px 누르는 곳·가로 넘침)은 빌드한 갤러리로 돌린다 — 0건이 기준.

```bash
npm run build:gallery
node ~/.claude/skills/mydraco-ui-review/scripts/ui-runtime.mjs --url http://gallery.local --setup gallery/ui-review.setup.mjs
```
