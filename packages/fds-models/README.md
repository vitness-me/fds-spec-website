# @vitness/fds-models

TypeScript types for the entity schemas of the Fitness Data Standard (FDS), one module per entity,
plus the definitions they share (`FdsCanonical`, `FdsMetadata`, `FdsMedia`, `FdsStatus`,
`FdsMetricUnit` and the structural key fields).

The types are generated from the published schemas, never written by hand. The package holds
types and the constants they derive from (enum values and each schema's `$id`), and nothing else:
no data, no dependencies, no network.

## Version

**The package version is the FDS release the types describe.** `@vitness/fds-models@X.Y.Z` is
generated from the schemas FDS release `X.Y.Z` names, and `FDS_RELEASE` says the same at runtime.
A new FDS release publishes a new version of this package; nothing else does.

## Install

```bash
npm install @vitness/fds-models
```

The package is an ES module.

```ts
import { FDS_MOVEMENT_VALUES, FDS_RELEASE, type FdsExercise, type FdsMovement } from '@vitness/fds-models';
import type { FdsBodyAtlas } from '@vitness/fds-models/body-atlas';
```

Each module has its own entry too: `./exercise`, `./equipment`, `./muscle`, `./muscle-category`,
`./body-atlas` and `./shared`; the tests hold this list to the package's `exports`. A consumer that must not see exercise types imports `./body-atlas`
and `./shared` only.

## What is generated

| Schema construct | TypeScript |
|---|---|
| Entity schema `exercise.schema.json` | `interface FdsExercise`, and `FDS_EXERCISE_SCHEMA` with the schema's `$id` and the entity version it names |
| `$defs/<name>` | `Fds<Name>`. A definition two schemas declare identically lives in `./shared` |
| Inline object | `<Parent><Property>`, such as `FdsExerciseClassification` |
| Array item object | Singular of the property, such as `views` → `FdsBodyAtlasView` or `categories` → `…Category`, else `<Name>Item` |
| String `enum` | `FDS_<NAME>_VALUES` (`as const`) and the union `Fds<Name>` derived from it |
| `additionalProperties` absent or `true` | An index signature, or `Record<string, unknown>` when no property is declared |
| `description`, `default`, `pattern`, `format`, bounds, array item bounds | The doc comment |

The generator throws on any JSON Schema keyword outside that list, on a `$ref` with a sibling
keyword other than `description`, on a `required` name that is not a property, and on an identifier that is invalid or
taken twice. A schema it cannot type exactly fails generation instead of producing a looser type.

Workout, program and the prescription library are not typed yet: their schemas use `oneOf`,
`allOf`, `anyOf`, `const` and `not`, which the generator does not express. The tests hold that
sentence to the generator's list.

## Development

From this directory, in a checkout of the FDS repository:

```bash
npm ci
npm run typecheck
npm run test:run
npm run build
```

`scripts/generate.ts` reads the release manifest and the published schemas of the release the
package version names, and writes `src/`. Run it with `npm run generate`. `src/` is committed, so
a schema change shows up as a reviewable type diff. Generation refuses a schema that is not
frozen, or whose bytes do not match their recorded hash: a version on npm cannot be withdrawn, so
it only ever describes schemas that can no longer change.

`test/drift.test.ts` fails when a committed model is not what the generator makes of the release,
or when `exports` misses a module. The repository's `check:versions` fails when `FDS_RELEASE` is
not the current FDS release.

### Moving to a new FDS release

In the pull request that cuts the release, once its schemas are frozen:

1. set `version` to the new release in `package.json` and in the two places at the top of
   `package-lock.json`;
2. run `npm run generate`;
3. move the `## [Unreleased]` entries of `CHANGELOG.md` under the new version.

Merging it publishes the new version, with provenance.

## Licence

MIT. See [LICENSE](./LICENSE).
