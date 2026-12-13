import { readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { generateModels } from './codegen.js';
import { isGenerated, packageVersion, readRelease, SRC_DIR } from './release.js';

/**
 * Writes `src/` from the schemas the FDS release named by the package version names, and removes
 * any generated file the release no longer produces.
 *
 * Run with: npm run generate, in packages/fds-models.
 */
const release = packageVersion();
const files = generateModels(release, readRelease(release).schemas);

for (const stale of readdirSync(SRC_DIR).filter((f) => isGenerated(f) && !(f in files)))
  rmSync(join(SRC_DIR, stale));
for (const [file, content] of Object.entries(files)) writeFileSync(join(SRC_DIR, file), content);

console.log(`Generated ${Object.keys(files).length} files from FDS release ${release}.`);
