import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

import { readRelease, TYPED } from '../scripts/release.js';

/**
 * `readRelease` against a synthetic specification tree: a manifest, the published schemas it
 * names and their integrity record, shaped like the real ones under `specification/`.
 */
const dirs: string[] = [];
afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

interface Tree {
  release?: Record<string, string>;
  libraries?: Record<string, string>;
  frozen?: boolean;
  /** Bytes written in place of the published schema whose name this is, after hashing the real ones. */
  tampered?: string;
}

/** Releases, versions and paths are fixture labels, so nothing here reads as a claim about FDS. */
const schemaOf = (name: string, version: string) =>
  `${JSON.stringify({ $id: `https://spec.example.test/${name}@${version}.json`, type: 'object' })}\n`;

function specification({ release, libraries = {}, frozen = true, tampered }: Tree = {}): string {
  const root = mkdtempSync(join(tmpdir(), 'fds-models-'));
  dirs.push(root);
  const entities = release ?? Object.fromEntries(TYPED.map((name) => [name, 'one']));
  const schemas: Record<string, unknown> = {};
  const integrity: Record<string, { sha256: string; frozen: boolean }> = {};

  for (const [name, version] of Object.entries({ ...entities, ...libraries })) {
    const path = `fixture/${name}@${version}.json`;
    const bytes = schemaOf(name, version);
    mkdirSync(join(root, 'schemas', dirname(path)), { recursive: true });
    writeFileSync(join(root, 'schemas', path), name === tampered ? bytes.replace('object', 'array') : bytes);
    schemas[name] = { current: version, versions: { [version]: { status: 'current', path } } };
    integrity[path] = { sha256: createHash('sha256').update(bytes).digest('hex'), frozen };
  }

  const manifest = { currentRelease: 'latest', releases: { latest: { entities, libraries } }, schemas };
  writeFileSync(join(root, 'releases.json'), JSON.stringify(manifest));
  writeFileSync(join(root, 'schemas', '.integrity.json'), JSON.stringify({ schemas: integrity }));
  return root;
}

describe('readRelease', () => {
  it('reads the schema of every typed entity at the version the release names', () => {
    const { schemas, currentRelease } = readRelease('latest', specification());

    expect(Object.keys(schemas).sort()).toEqual([...TYPED].sort());
    expect(schemas.muscle?.$id).toBe('https://spec.example.test/muscle@one.json');
    expect(currentRelease).toBe('latest');
  });

  it('refuses a release the manifest does not list', () => {
    expect(() => readRelease('unlisted', specification())).toThrow(
      'FDS release unlisted is not in specification/releases.json',
    );
  });

  it('refuses a schema that is not frozen, since a published type must describe final bytes', () => {
    expect(() => readRelease('latest', specification({ frozen: false }))).toThrow(
      'fixture/body-atlas@one.json is not frozen',
    );
  });

  it('refuses a schema whose bytes do not hash to the recorded value', () => {
    expect(() => readRelease('latest', specification({ tampered: 'exercise' }))).toThrow(
      'fixture/exercise@one.json does not match its sha256',
    );
  });

  it('refuses a release that lacks a typed entity', () => {
    const release = Object.fromEntries(TYPED.filter((name) => name !== 'equipment').map((name) => [name, 'one']));

    expect(() => readRelease('latest', specification({ release }))).toThrow(
      'FDS release latest does not name equipment',
    );
  });

  it('refuses a release naming an entity it neither types nor lists as untyped, so none is dropped silently', () => {
    const release = { ...Object.fromEntries(TYPED.map((name) => [name, 'one'])), session: 'one' };

    expect(() => readRelease('latest', specification({ release }))).toThrow(
      'FDS release latest names session, which this package neither types nor lists in UNTYPED',
    );
  });

  it('skips the entities and libraries listed as untyped', () => {
    const release = { ...Object.fromEntries(TYPED.map((name) => [name, 'one'])), workout: 'one' };
    const { schemas } = readRelease('latest', specification({ release, libraries: { prescription: 'one' } }));

    expect(Object.keys(schemas)).not.toContain('workout');
    expect(Object.keys(schemas)).not.toContain('prescription');
  });
});
