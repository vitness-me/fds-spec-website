// Generated from FDS release 1.6.0 by scripts/generate.ts. Do not edit.
// Regenerate with: npm run generate, in packages/fds-models.

/** The FDS release these models are generated from. */
export const FDS_RELEASE = '1.6.0';

export interface FdsCanonical {
  /** Schema: minLength 1. */
  name: string;
  /** Schema: pattern `^[a-z0-9-]{2,}$`. */
  slug: string;
  /** Schema: minLength 1. */
  description?: string;
  /** Schema: uniqueItems true. Items: minLength 1. */
  aliases?: string[];
  localized?: FdsCanonicalLocalizedItem[];
}

export interface FdsCanonicalLocalizedItem {
  lang: string;
  /** Schema: minLength 1. */
  name: string;
  /** Schema: minLength 1. */
  description?: string;
  /** Schema: uniqueItems true. Items: minLength 1. */
  aliases?: string[];
}

export interface FdsMetadata {
  /** Schema: format date-time. */
  createdAt: string;
  /** Schema: format date-time. */
  updatedAt: string;
  source?: string;
  version?: string;
  status: FdsStatus;
  deprecated?: FdsMetadataDeprecated;
  externalRefs?: FdsMetadataExternalRef[];
  history?: FdsMetadataHistoryItem[];
}

export interface FdsMetadataDeprecated {
  /** Schema: pattern `^[0-9]+\.[0-9]+\.[0-9]+$`. */
  since?: string;
  replacedBy?: string;
}

export interface FdsMetadataExternalRef {
  system: string;
  id: string;
}

export interface FdsMetadataHistoryItem {
  /** Schema: format date-time. */
  at?: string;
  actor?: string;
  change?: string;
}

/** Default: `"active"`. */
export const FDS_STATUS_VALUES = [
  'draft',
  'review',
  'active',
  'inactive',
  'deprecated',
] as const;
export type FdsStatus = (typeof FDS_STATUS_VALUES)[number];

/**
 * The equipment's structural key: what kind of equipment it is and its form, in codes FDS publishes. Optional; the pattern checks the header only. See https://spec.vitness.me/docs/core-concepts/structural-keys/equipment-key
 *
 * Schema: pattern `^FXE=1\.0[SN]/`.
 */
export type FdsFxe = string;

export interface FdsMediaItem {
  type: FdsMediaItemType;
  /** Schema: format uri. */
  uri: string;
  caption?: string;
  license?: string;
  attribution?: string;
}

export const FDS_MEDIA_ITEM_TYPE_VALUES = [
  'image',
  'video',
  'doc',
  '3d',
] as const;
export type FdsMediaItemType = (typeof FDS_MEDIA_ITEM_TYPE_VALUES)[number];

export type FdsMedia = FdsMediaItem[];

export const FDS_METRIC_UNIT_VALUES = [
  'count',
  'kg',
  'lb',
  's',
  'min',
  'm',
  'km',
  'mi',
  'm_s',
  'km_h',
  'min_per_km',
  'min_per_mi',
  'W',
  'bpm',
  'kcal',
  'cm',
  'in',
  'percent',
  'rpm',
  'spm',
  'level',
  'ms',
] as const;
export type FdsMetricUnit = (typeof FDS_METRIC_UNIT_VALUES)[number];

/**
 * The muscle's structural key: one muscle, or one part of it, by its anatomical term. Optional; the pattern checks the header only. See https://spec.vitness.me/docs/core-concepts/structural-keys/muscle-key
 *
 * Schema: pattern `^FXM=1\.0/`.
 */
export type FdsFxm = string;

/**
 * The muscle category's structural key: the set of muscles the category holds. Optional; the pattern checks the header only. See https://spec.vitness.me/docs/core-concepts/structural-keys/muscle-category-key
 *
 * Schema: pattern `^FXMG=1\.0/`.
 */
export type FdsFxmg = string;
