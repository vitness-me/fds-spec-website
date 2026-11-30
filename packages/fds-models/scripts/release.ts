import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import type { JsonSchema } from './codegen.js';

const PACKAGE_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/** This repository's `specification/`: the release manifest and the published schemas. */
const SPECIFICATION = resolve(PACKAGE_ROOT, '../../specification');

/** Where the generated models are written. */
export const SRC_DIR = join(PACKAGE_ROOT, 'src');

/** The package manifest. Its `version` is the FDS release the models are generated from. */
export const PACKAGE_JSON = join(PACKAGE_ROOT, 'package.json');

/** Whether a file in `src/` is generator output that only the generator may add or remove. */
export const isGenerated = (file: string) => file.endsWith('.generated.ts');

/** The entities typed, by their name in `specification/releases.json`. */
export const TYPED = ['body-atlas', 'equipment', 'exercise', 'muscle', 'muscle-category'];

/**
 * What a release names that the package does not type yet, and why. A release that names anything
 * outside this and `TYPED` fails generation, so a new entity is a decision rather than an omission.
 */
export const UNTYPED: Record<string, string> = {
  workout: 'uses oneOf, const and not, which the generator does not type',
  program: 'uses oneOf, allOf, anyOf, const and not, which the generator does not type',
  prescription: 'a library of definitions with no root document, using oneOf, const and not',
};

interface Manifest {
  currentRelease: string;
  releases: Record<string, { entities: Record<string, string>; libraries?: Record<string, string> }>;
  schemas: Record<string, { versions: Record<string, { path?: string }> }>;
}

const readJson = <T>(path: string) => JSON.parse(readFileSync(path, 'utf8')) as T;

/** The package's version, which is the FDS release it types. */
export const packageVersion = () => readJson<{ version: string }>(PACKAGE_JSON).version;

/**
 * The schemas of the typed entities at the versions `release` names, read from the published
 * tree. Each must be frozen and hash to its recorded value: a type on npm cannot be withdrawn, so
 * it may only describe bytes that can no longer change.
 */
export function readRelease(release: string, specification = SPECIFICATION) {
  const manifest = readJson<Manifest>(join(specification, 'releases.json'));
  const { schemas: integrity } = readJson<{ schemas: Record<string, { sha256: string; frozen: boolean }> }>(
    join(specification, 'schemas', '.integrity.json'),
  );

  const named = manifest.releases[release];
  if (!named) throw new Error(`FDS release ${release} is not in specification/releases.json.`);
  const versions: Record<string, string> = { ...named.entities, ...named.libraries };

  for (const name of Object.keys(versions))
    if (!TYPED.includes(name) && !(name in UNTYPED))
      throw new Error(`FDS release ${release} names ${name}, which this package neither types nor lists in UNTYPED.`);

  const schemas: Record<string, JsonSchema> = {};
  for (const name of TYPED) {
    const version = versions[name];
    if (!version) throw new Error(`FDS release ${release} does not name ${name}.`);
    const path = manifest.schemas[name]?.versions[version]?.path;
    if (!path) throw new Error(`${name} ${version} has no published path in specification/releases.json.`);

    const bytes = readFileSync(join(specification, 'schemas', path));
    const record = integrity[path];
    if (!record?.frozen) throw new Error(`${path} is not frozen; types are published for frozen schemas only.`);
    if (createHash('sha256').update(bytes).digest('hex') !== record.sha256)
      throw new Error(`${path} does not match its sha256 in specification/schemas/.integrity.json.`);

    schemas[name] = JSON.parse(bytes.toString('utf8')) as JsonSchema;
  }

  return { schemas, currentRelease: manifest.currentRelease };
}
