import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { generateModels } from '../scripts/codegen.js';
import { isGenerated, PACKAGE_JSON, packageVersion, readRelease, SRC_DIR } from '../scripts/release.js';

/**
 * Drift guard. The package's version names an FDS release, and `src/` is what the generator makes
 * of the frozen schemas that release names in `specification/releases.json`. Editing a model by
 * hand, moving the version without regenerating, or a schema changing under the models all fail
 * here.
 */
const release = packageVersion();
const { schemas, currentRelease } = readRelease(release);
const expected = generateModels(release, schemas);

describe('the package version', () => {
  it('is the current FDS release, so the published types never lag the standard', () => {
    expect(
      release,
      `FDS release ${currentRelease} is out: set "version" to ${currentRelease} in package.json and ` +
        'package-lock.json, run npm run generate, and add its CHANGELOG section',
    ).toBe(currentRelease);
  });
});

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
      exports: Record<string, { types: string; import: string }>;
    };
    const modules = Object.keys(expected)
      .filter(isGenerated)
      .map((f) => f.slice(0, -'.generated.ts'.length));
    const entries = (dist: string) => ({ types: `./dist/${dist}.d.ts`, import: `./dist/${dist}.js` });

    expect(exports).toEqual({
      '.': entries('index'),
      ...Object.fromEntries(modules.map((m) => [`./${m}`, entries(`${m}.generated`)])),
    });
  });
});
