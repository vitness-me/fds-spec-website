# Changelog

All notable changes to `@vitness/fds-models` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
The version is the FDS release the types describe, so it does not follow
Semantic Versioning on its own: a change in the types comes from the release.

## [Unreleased]

## [1.6.0] - 2026-11-30

The first release. The 0.0.1 on npm before it is a deprecated placeholder
that created the package name.

### Added

- **Types for FDS release 1.6.0.** Exercise, equipment, muscle, muscle
  category and body atlas, generated from the published, frozen schemas, with
  the definitions they share in `./shared`: canonical names, metadata, media,
  status, metric units and the structural key fields `fxi`, `fxe`, `fxm` and
  `fxmg`.
- **Constants.** `FDS_RELEASE`, each schema's `$id` and entity version, and
  the values of every string enum as `as const` arrays.
- **One entry per module**, so a consumer can import one entity's types alone.
