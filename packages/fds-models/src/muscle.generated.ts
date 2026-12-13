// Generated from FDS release 1.6.0 by scripts/generate.ts. Do not edit.
// Regenerate with: npm run generate, in packages/fds-models.

import type { FdsCanonical, FdsFxm, FdsMedia, FdsMetadata } from './shared.generated.js';

/** The pinned `$id` of the muscle schema and the entity schema version it names. */
export const FDS_MUSCLE_SCHEMA = {
  id: 'https://spec.vitness.me/schemas/muscle/v1.1.0/muscle.schema.json',
  version: '1.1.0',
} as const;

/** FDS Muscle (v1.1.0) */
export interface FdsMuscle {
  /** Schema: pattern `^[0-9]+\.[0-9]+\.[0-9]+$`. */
  schemaVersion: string;
  id: string;
  fxm?: FdsFxm;
  canonical: FdsCanonical;
  classification: FdsMuscleClassification;
  media?: FdsMedia;
  attributes?: Record<string, unknown>;
  extensions?: Record<string, unknown>;
  heatmap?: FdsMuscleHeatmap;
  metadata: FdsMetadata;
}

export interface FdsMuscleClassification {
  categoryId: string;
  region: FdsRegionGroup;
  laterality?: FdsLaterality;
  tags?: string[];
}

export interface FdsMuscleHeatmap {
  atlasId: string;
  /** Schema: minItems 1. */
  regions: FdsMuscleHeatmapRegion[];
}

export interface FdsMuscleHeatmapRegion {
  areaId: string;
  /** Schema: minimum 0; maximum 1. Default: `1`. */
  weight?: number;
}

export const FDS_LATERALITY_VALUES = [
  'left',
  'right',
  'bilateral',
  'unilateral',
  'n/a',
] as const;
export type FdsLaterality = (typeof FDS_LATERALITY_VALUES)[number];

export const FDS_REGION_GROUP_VALUES = [
  'upper-front',
  'upper-back',
  'lower-front',
  'lower-back',
  'core',
  'full-body',
  'n/a',
] as const;
export type FdsRegionGroup = (typeof FDS_REGION_GROUP_VALUES)[number];
