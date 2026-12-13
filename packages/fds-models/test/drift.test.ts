import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { generateModels } from '../scripts/codegen.js';
import { isGenerated, PACKAGE_JSON, packageVersion, readRelease, SRC_DIR, TYPED, UNTYPED } from '../scripts/release.js';

/**
 * Drift guard. The package's version names an FDS release, and `src/` is what the generator makes
 * of the frozen schemas that release names in `specification/releases.json`. Editing a model by
 * hand, moving the version without regenerating, or a schema changing under the models all fail
 * here. That the release is the current one is the D31 floor, which `check:versions` enforces on
 * the generated `FDS_RELEASE`.
 */
const release = packageVersion();
const expected = generateModels(release, readRelease(release).schemas);

describe('generated models', () => {
  it.each(Object.keys(expected))('%s is what the generator makes of the release', (file) => {
    const committed = readFileSync(join(SRC_DIR, file), 'utf8');

    expect(committed, `${file} is stale: run npm run generate in packages/fds-models`).toBe(expected[file]);
  });

  it('has no generated file the release no longer produces', () => {
    const onDisk = readdirSync(SRC_DIR).filter(isGenerated);

    expect(onDisk.sort()).toEqual(Object.keys(expected).filter(isGenerated).sort());
  });

  it('exports each generated module on its own subpath, so a consumer can import one entity alone', () => {
    const { exports } = JSON.parse(readFileSync(PACKAGE_JSON, 'utf8')) as {
      exports: Record<string, { types: string; default: string }>;
    };
    const modules = Object.keys(expected)
      .filter(isGenerated)
      .map((f) => f.slice(0, -'.generated.ts'.length));
    const entries = (dist: string) => ({ types: `./dist/${dist}.d.ts`, default: `./dist/${dist}.js` });

    expect(exports).toEqual({
      '.': entries('index'),
      ...Object.fromEntries(modules.map((m) => [`./${m}`, entries(`${m}.generated`)])),
    });
  });

  it('has a README that names every subpath and every schema it does not type yet', () => {
    const readme = readFileSync(join(SRC_DIR, '../README.md'), 'utf8');
    const subpaths = Object.keys(expected)
      .filter(isGenerated)
      .map((f) => `./${f.slice(0, -'.generated.ts'.length)}`);
    const untyped = /^(.*) (?:is|are) not typed yet/m.exec(readme)?.[1] ?? '';

    expect([...new Set(readme.match(/`\.\/[a-z-]+`/g)?.map((s) => s.slice(1, -1)))].sort()).toEqual(subpaths.sort());
    const named = new Set([...TYPED, ...UNTYPED]);

    expect(untyped.toLowerCase().match(/[a-z-]+/g)?.filter((word) => named.has(word)).sort()).toEqual([...UNTYPED].sort());
  });
});
