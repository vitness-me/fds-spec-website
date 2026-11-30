// Generated from FDS release 1.6.0 by scripts/generate.ts. Do not edit.
// Regenerate with: npm run generate, in packages/fds-models.

import type { FdsCanonical, FdsFxmg, FdsMedia, FdsMetadata } from './shared.generated.js';

/** The pinned `$id` of the muscle-category schema and the entity schema version it names. */
export const FDS_MUSCLE_CATEGORY_SCHEMA = {
  id: 'https://spec.vitness.me/schemas/muscle/muscle-category/v1.1.0/muscle-category.schema.json',
  version: '1.1.0',
} as const;

/** FDS Muscle Category (v1.1.0) */
export interface FdsMuscleCategory {
  /** Schema: pattern `^[0-9]+\.[0-9]+\.[0-9]+$`. */
  schemaVersion: string;
  id: string;
  fxmg?: FdsFxmg;
  canonical: FdsCanonical;
  classification?: FdsMuscleCategoryClassification;
  media?: FdsMedia;
  attributes?: Record<string, unknown>;
  extensions?: Record<string, unknown>;
  metadata: FdsMetadata;
}

export interface FdsMuscleCategoryClassification {
  tags?: string[];
  [key: string]: unknown;
}
