---
title: Changelog
description: FDS version history and changes
sidebar_position: 3
---

# Fitness Data Standard — Changelog

All notable changes to the FDS RFCs and schemas are documented here.

The format is inspired by Keep a Changelog, and the project adheres to Semantic Versioning for spec releases.

## [Unreleased]
- Extension namespace policy (draft).
- Conformance cases for the four structural keys, in `specification/conformance/structural-keys/`.
- A wall, and a chair held as a brace, are never an exercise's main equipment, as the floor already was not. No key is written differently, and no schema changes.

## Schema release — exercise 1.2.0, equipment 1.2.0, workout 1.2.0, muscle 1.1.0, muscle-category 1.1.0, prescription 1.1.0, program 1.1.0 (2026-11-26)

### Added
- The optional structural keys, each a string whose pattern checks only the
  header: `fxi` on an exercise (exercise 1.2.0), `fxe` on a piece of equipment
  (equipment 1.2.0), `fxm` on a muscle (muscle 1.1.0) and `fxmg` on a muscle
  category (muscle-category 1.1.0). A key describes the thing in codes the
  standard publishes, so two catalogs can find the same record whatever they
  call it. It is not an identifier. See Core Concepts → Structural Keys.
- The same keys on every reference that names an exercise, a piece of equipment
  or a muscle by id and name: `fxi` on an exercise reference, `fxe` on an
  equipment reference, and `fxm` with the `fxmg` of the muscle's category on a
  muscle reference. Exercise, workout, program and the prescription library's
  band-resistance load carry them.

### Changed
- Release **1.6.0** names exercise, equipment and workout at 1.2.0, and muscle,
  muscle-category, prescription and program at 1.1.0. Body-atlas stays at
  1.1.0.
- The transformer bundles release 1.6.0 and defaults to it. 1.0.0 through 1.5.0
  remain bundled.
- Examples move beside their new schemas and carry the keys of what they name.
  Examples name individual muscles; a group such as the quadriceps is a muscle
  category record with `fxmg`.

### Compatibility
- Purely additive. Every document valid under the previous versions validates
  against the new ones unchanged; a document using a key is rejected by the
  previous schemas, which is what makes this a version rather than an edit.
- **`exercises/v1.1.0/`, `equipment/v1.1.0/`, `muscle/v1.0.0/`,
  `muscle/muscle-category/v1.0.0/`, `prescription/v1.0.0/`, `workout/v1.1.0/`
  and `program/v1.0.0/` stay published and frozen.** Releases up to 1.5.0 name
  them, and a client pinned to any of those releases must keep resolving them.

## Schema release — body-atlas 1.1.0 (2026-11-14)

### Added
- `license` and `attribution` on a view's `asset`, both optional strings. An
  atlas could not say on what terms its own drawings may be used, though every
  media item in FDS already could. `license` is an SPDX identifier where one
  applies, free text otherwise, and describes the artwork at `uri`, not the
  atlas document. Absence means unstated, not public domain, so a missing
  `license` is not permission (RFC-005 §4.2).

### Changed
- Release **1.5.0** names body-atlas at 1.1.0. Every other entity and the
  prescription library stay at the versions 1.4.0 names.
- The transformer bundles release 1.5.0 and defaults to it. 1.0.0 through 1.4.0
  remain bundled.
- The body-atlas example moves beside the 1.1.0 schema and states the terms of
  one of its two views.

### Compatibility
- Purely additive. Every 1.0.0 atlas validates against 1.1.0 unchanged; a 1.1.0
  atlas using either field is rejected by the 1.0.0 schema, which is what makes
  this a version rather than an edit.
- **`atlas/v1.0.0/` stays published and frozen.** Releases 1.0.0 through 1.4.0
  declare body-atlas at 1.0.0, and a client pinned to any of them must keep
  resolving it.

## Tooling — the mapping schema is frozen (2026-08-11)

No entity schema changed, no release was added, and the current release is where
it was. Recorded here because one entry changes what the standard promises about
a published URL, and that is a governance fact rather than a packaging one.

### Changed
- **The mapping schema at 1.1.0 is frozen.** It was published deliberately
  unfrozen, because freezing bytes at a permanent URL is the one act here that
  cannot be taken back, and it has now been served long enough to be named by
  `$schema` in configuration files this project does not own. Its bytes will not
  change again: a change means a new version directory beside it. The 1.0.0
  mapping schema stays published and stays frozen, as it has since it was
  superseded.

  A mapping schema is `kind: tooling` in the release manifest — it configures a
  tool and no release names it — so freezing it is a decision about that URL
  alone.

- The reference tooling is released as **0.2.0**, both packages. Neither is part
  of a spec release, but the transformer is how most consumers first meet the
  standard, so three of its changes are worth knowing about from here: it now
  resolves every published release offline rather than only the oldest, it
  defaults to the current release rather than to 1.0.0, and `validate --version`
  validates instead of matching the program's own flag, printing a package
  version and exiting successfully without reading the input. The skill package
  documents every entity and library the current release names, which is gated
  on each run.

## Schema release — workout 1.1.0 (2026-08-10)

### Added
- `settings[]` on a workout item and on a single set — machine and environment
  settings the session prescribes, as a metric shape from RFC-001 with a value
  attached. A treadmill incline and a bike cadence had no home before this;
  `incline`, `cadence` and `resistanceLevel` were in the metric vocabulary with
  nowhere to attach a value.
- `zone` on a set. Load, repetitions, tempo and rest were always statable per
  set and intensity was not, so a session whose intensity climbed set by set had
  to be split into one item per step. That was an asymmetry, not a decision.
- `workout.machine-settings.example.json`, and ten cardio and endurance sessions
  completing §4.4 of the coverage matrix.

### Changed
- The transformer bundles release **1.4.0**, which serves workout at 1.1.0.
  1.0.0 through 1.3.0 remain bundled.
- `check:scenarios` now enforces all seven answerable sections of the coverage
  matrix — **87 rows**, up from 54.

### Compatibility
- Purely additive. Every 1.0.0 workout document validates against 1.1.0
  unchanged; a 1.1.0 document using either addition is rejected by the 1.0.0
  schema, which is what makes this a version rather than an edit.
- **`workout/v1.0.0/` stays published and frozen.** Transformer releases 1.2.0
  and 1.3.0 declare workout at 1.0.0, and a frozen URL that disappears is worse
  than one that changes.

## Schema release — program 1.0.0 (2026-08-10)

### Added
- `program/v1.0.0` — RFC-008 training program. A schedule of workout references
  over time: cycles, weeks, day placement, per-occurrence overrides, progression
  rules and conditional branching. A program does not contain workouts; it
  points at them, so a session shared by four programs is authored once and
  fixed once.
- `references.trainingMaxes[]` — declares which lifts a program is computed from
  and how the caller derives each number. It never carries the number, and
  RFC-008 §8.1 states as normative text that an implementation MUST NOT add one.
- 18 worked program examples, one per row of §4.6 periodization and §4.7
  scheduling in the coverage matrix.
- Four registries under `specification/registries/`: exercise type, workout
  type, block role and intensity zone. `exerciseType` carries no `enum` and no
  `examples`, so its registry is the only place that vocabulary is written down.
- Website pages for the workout, program and prescription schemas. All three had
  been published at frozen URLs the documentation never mentioned.

### Changed
- The transformer bundles release **1.3.0**, which adds program. 1.0.0 through
  1.2.0 remain bundled for consumers pinned to them.
- `discovery.md` covers all seven entities and adds `entity_versions`. A release
  names a *set* of entity versions, so a client that expands a release into a
  path segment requests URLs that were never published.
- A remote schema fetch that answers 200 with something other than a schema now
  fails with a message naming the content type and the URL. Previously the parse
  error was swallowed and the transformer fell back to bundled schemas silently,
  which is indistinguishable from being offline.

### Fixed
- The published metrics guide page had not been rebuilt after the metric
  vocabulary was extended, so the website documented types the standard had
  moved past.
- A training-max slot is matched by its `exercise`, not by its `id`. The schema
  had described the wrong key.

### Compatibility
- Purely additive. No existing schema changed; every published example validates
  unchanged. Every published schema is now frozen.

## Schema release — prescription 1.0.0, workout 1.0.0 (2026-08-09)

### Added
- `prescription/v1.0.0` — RFC-006 definition library: `loadTarget` (13 methods),
  `repTarget`, `tempo`, `restSpec`, `intensityZone`, `setScheme`,
  `progressionRule`. Not an entity; its root validates nothing, and RFC-007 and
  RFC-008 compose its definitions.
- `workout/v1.0.0` — RFC-007 prescribed training session. Blocks of items with an
  execution `mode`, so circuits, EMOM, AMRAP, Tabata and interval work need no
  schema of their own.
- `repStyle` on workout items and sets, covering partials and one-and-a-half
  reps — the two scenario-matrix rows nothing else could express.
- 36 worked workout examples, one per row of §4.1 and §4.2 of the coverage
  matrix, and 69 prescription fixtures covering every discriminator value.

### Changed
- The transformer bundles release **1.2.0**, which adds workout. 1.1.0 and 1.0.0
  remain bundled for consumers pinned to them. A release names a *set* of entity
  versions, so gaining an entity is a new set even though no existing entity
  changed.
- CI gained four checks: the metrics guide covers the metric vocabulary, RFCs and
  their schemas agree in both directions, prescription fixtures match the
  definitions they exemplify, and every scenario-matrix row has a worked example.

### Compatibility
- Purely additive. No existing schema changed; every published example validates
  unchanged.

## Schema release — exercise 1.1.0, equipment 1.1.0 (2026-08-06)

Entities version independently. This release moves exercise and equipment
forward; muscle, muscle-category and body-atlas are unchanged and keep their
`v1.0.0` URLs.

### Added
- `exercises/v1.1.0` — optional `loading` block describing how a movement accepts
  external load (`externalLoad`, `assisted`, `asymmetric`).
- `equipment/v1.1.0` — optional `loading` block carrying the implement's smallest
  usable load step (`increment`) and whether load is stack-selected (`stackBased`).
  Increments live on equipment, not exercise: the smallest step is a property of
  the implement.
- Metric vocabulary: `rir`, `percent1RM`, `percentBodyweight`, `velocity`,
  `cadence`, `rounds`, `sets`, `rest`, `incline`, `resistanceLevel`, `oneRepMax`.
- Metric units: `percent`, `rpm`, `spm`, `level`, `ms`.
- Examples: `exercise.example.assisted`, `exercise.example.conditioning`,
  `exercise.example.velocity`, `equipment.example.stack`.

### Changed
- `specification/schemas/.integrity.json` records a sha256 per published schema.
  A frozen entry can no longer change content — publishing a new version is the
  only way to change a released URL.
- The transformer bundles 1.1.0 alongside 1.0.0 and defaults to 1.1.0. Pin
  `--version 1.0.0` to stay on the previous release.

### Compatibility
- Additive only. Every document valid under the previous schemas remains valid;
  all existing examples validate unchanged.
- `exercises/v1.0.0` and `equipment/v1.0.0` are superseded rather than frozen in
  place — they had no external consumers at the time of release.

## [0.1.0] — 2025-09-09 (Draft)
### Added
- RFC‑001 Exercise Data Model (Draft) with schema `exercises/v1.0.0` and example.
- RFC‑002 Equipment Data Model (Draft) with schema `equipment/v1.0.0` and example.
- RFC‑003 Muscle Data Model (Draft) with schema `muscle/v1.0.0` and example.
- RFC‑004 Muscle Category Data Model (Draft) with schema `muscle/muscle-category/v1.0.0` and example.

### Notes
- Identifier policy clarified: UUIDv4 is required in production; examples may use illustrative IDs for readability.
- Versioning and compatibility rules established for producers/consumers.
