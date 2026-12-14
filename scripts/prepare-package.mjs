import { copyFile, cp, readFile, writeFile } from 'node:fs/promises';

const source = new URL('../', import.meta.url);
const output = new URL('dist-package/', source);
const manifest = JSON.parse(await readFile(new URL('package.json', source), 'utf8'));

await cp(new URL('src/css/', source), new URL('css/', output), { recursive: true });
for (const file of ['README.md', 'DESIGN.md', 'UX.md', 'LICENSE', 'THIRD-PARTY-NOTICES']) {
  await copyFile(new URL(file, source), new URL(file, output));
}

const exports = {
  '.': { types: './types/index.d.ts', default: './index.js' },
  './format': { types: './types/format.d.ts', default: './format.js' },
};
for (const name of ['styles', 'tokens', 'tailwind', 'components', 'gaming']) {
  exports[`./${name}.css`] = `./css/${name}.css`;
}

await writeFile(new URL('package.json', output), JSON.stringify({
  name: manifest.name,
  version: manifest.version,
  repository: { type: 'git', url: 'git+https://github.com/shinkeonkim/koa-design-system.git' },
  publishConfig: { registry: 'https://registry.npmjs.org/', access: 'public' },
  description: manifest.description,
  license: 'MIT',
  type: 'module',
  exports,
  sideEffects: ['**/*.css'],
  peerDependencies: manifest.peerDependencies,
}, null, 2) + '\n');
