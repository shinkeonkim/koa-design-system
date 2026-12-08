# my-design-system

개인 프로젝트용 디자인 시스템 — 토큰 · 기본 스타일 · React 컴포넌트 · Tailwind v4 프리셋 · 아이콘.
규칙과 토큰 표는 [DESIGN.md](DESIGN.md).

## 쓰기

```jsonc
// package.json — 같은 폴더 이웃 저장소로 링크
"dependencies": { "my-design-system": "file:../my-design-system" }
```

```css
/* Tailwind v4 */
@import 'tailwindcss';
@import 'my-design-system/tailwind.css';
@import 'my-design-system/styles.css';
@source '../node_modules/my-design-system/src';
```

```tsx
import { Button, Panel, ToastProvider, applyTheme } from 'my-design-system';
applyTheme('system'); // 'light' | 'dark'
```

Vite 에서는 링크된 패키지가 자기 React 를 따로 들고 오지 않도록 `resolve.dedupe: ['react', 'react-dom']` 를 둔다.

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
