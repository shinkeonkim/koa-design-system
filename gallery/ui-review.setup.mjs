// 갤러리 화면 점검(mydraco-ui-review 스킬) setup — 서버 없이 빌드한 갤러리(dist-gallery/)를 가짜 주소로 돌려준다.
//   npm run build:gallery
//   node ~/.claude/skills/mydraco-ui-review/scripts/ui-runtime.mjs --url http://gallery.local --setup gallery/ui-review.setup.mjs
// 넓은 화면(초점 표시)·휴대폰(24px 누르는 곳·가로 넘침)을 본다. 0건이 기준.
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const SITE = join(import.meta.dirname, '..', 'dist-gallery');
const serve = (page) =>
  page.route('http://gallery.local/**', (route) => {
    const p = new URL(route.request().url()).pathname;
    const file = join(SITE, p === '/' ? 'index.html' : p);
    return existsSync(file) ? route.fulfill({ path: file }) : route.fulfill({ status: 404, body: 'not found' });
  });

export const targets = [''];
export async function steps(page, { origin, check }) {
  await serve(page);
  await page.goto(`${origin}/`);
  await page.waitForLoadState('networkidle');
  await check('첫 화면');
  // 메뉴·대화상자·서랍을 연 뒤도 본다
  for (const [name, label] of [
    ['메뉴 연 뒤', /^메뉴$/],
    ['대화상자 연 뒤', /대화상자 열기/],
    ['서랍 연 뒤', /서랍 열기/],
    ['확인 창 연 뒤', /^모두 지우기$/],
  ]) {
    const trigger = page.getByRole('button', { name: label }).first();
    if (!(await trigger.count())) continue;
    await trigger.click();
    await check(name);
    await page.keyboard.press('Escape');
  }
}
