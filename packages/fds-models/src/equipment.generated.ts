// Generated from FDS release 1.6.0 by scripts/generate.ts. Do not edit.
// Regenerate with: npm run generate, in packages/fds-models.

import type { FdsFxe, FdsMedia, FdsMetadata, FdsMetricUnit } from './shared.generated.js';

/** The pinned `$id` of the equipment schema and the entity schema version it names. */
export const FDS_EQUIPMENT_SCHEMA = {
  id: 'https://spec.vitness.me/schemas/equipment/v1.2.0/equipment.schema.json',
  version: '1.2.0',
} as const;

/** FDS Equipment (v1.2.0) */
export interface FdsEquipment {
  /** Schema: pattern `^[0-9]+\.[0-9]+\.[0-9]+$`. */
  schemaVersion: string;
  id: string;
  fxe?: FdsFxe;
  canonical: FdsEquipmentCanonical;
  classification?: FdsEquipmentClassification;
  loading?: FdsEquipmentLoading;
  media?: FdsMedia;
  attributes?: Record<string, unknown>;
  extensions?: Record<string, unknown>;
  metadata: FdsMetadata;
}

export interface FdsEquipmentCanonical {
  /** Schema: minLength 1. */
  name: string;
  slug: FdsSlug;
  /** Schema: minLength 1. */
  description?: string;
  abbreviation?: string;
  aliases?: FdsAliases;
  localized?: FdsLocalizedNames;
}

export interface FdsEquipmentClassification {
  tags?: string[];
}

/** Schema: uniqueItems true. Items: minLength 1. */
export type FdsAliases = string[];

/** Loading characteristics of an implement. */
export interface FdsEquipmentLoading {
  /** Smallest usable load step (2.5 kg plate pair, 5 lb dumbbell jump, one pin on a stack). Authoritative for plate math. */
  increment?: FdsEquipmentLoadingIncrement;
  /**
   * Load is selected from discrete stack positions rather than free weight.
   *
   * Default: `false`.
   */
  stackBased?: boolean;
}

export interface FdsEquipmentLoadingIncrement {
  /** Schema: exclusiveMinimum 0. */
  value: number;
  unit: FdsMetricUnit;
}

export interface FdsLocalizedName {
  lang: string;
  /** Schema: minLength 1. */
  name: string;
  /** Schema: minLength 1. */
  description?: string;
  /** Schema: uniqueItems true. Items: minLength 1. */
  aliases?: string[];
}

export type FdsLocalizedNames = FdsLocalizedName[];

/** Schema: pattern `^[a-z0-9-]{2,}$`. */
export type FdsSlug = string;
