// Generated from FDS release 1.6.0 by scripts/generate.ts. Do not edit.
// Regenerate with: npm run generate, in packages/fds-models.

import type { FdsCanonical, FdsMetadata } from './shared.generated.js';

/** The pinned `$id` of the body-atlas schema and the entity schema version it names. */
export const FDS_BODY_ATLAS_SCHEMA = {
  id: 'https://spec.vitness.me/schemas/atlas/v1.1.0/body-atlas.schema.json',
  version: '1.1.0',
} as const;

/** FDS Body Atlas (v1.1.0) */
export interface FdsBodyAtlas {
  /** Schema: pattern `^[0-9]+\.[0-9]+\.[0-9]+$`. */
  schemaVersion: string;
  id: string;
  canonical: FdsCanonical;
  /** Schema: minItems 1. */
  views: FdsBodyAtlasView[];
  /** Schema: minItems 1. */
  areas: FdsBodyAtlasArea[];
  attributes?: Record<string, unknown>;
  extensions?: Record<string, unknown>;
  metadata: FdsMetadata;
}

export interface FdsBodyAtlasView {
  id: string;
  kind: FdsBodyAtlasViewKind;
  asset: FdsBodyAtlasViewAsset;
}

export const FDS_BODY_ATLAS_VIEW_KIND_VALUES = [
  'anterior',
  'posterior',
  'left-lateral',
  'right-lateral',
  'superior',
  'inferior',
] as const;
export type FdsBodyAtlasViewKind = (typeof FDS_BODY_ATLAS_VIEW_KIND_VALUES)[number];

export interface FdsBodyAtlasViewAsset {
  type: FdsBodyAtlasViewAssetType;
  /** Schema: format uri. */
  uri: string;
  /** SPDX identifier where one applies, or a free-text term. Applies to the asset at uri, not to this atlas document. Absence means unstated, not public domain. */
  license?: string;
  /** Credit text the asset's terms ask a recipient to show. */
  attribution?: string;
}

export const FDS_BODY_ATLAS_VIEW_ASSET_TYPE_VALUES = [
  'svg',
  'image',
  '3d',
] as const;
export type FdsBodyAtlasViewAssetType = (typeof FDS_BODY_ATLAS_VIEW_ASSET_TYPE_VALUES)[number];

export interface FdsBodyAtlasArea {
  id: string;
  canonical: FdsBodyAtlasAreaCanonical;
  /** Schema: minItems 1. */
  bindings: FdsBodyAtlasAreaBinding[];
}

export interface FdsBodyAtlasAreaCanonical {
  name: string;
  /** Schema: pattern `^[a-z0-9-.]+$`. */
  slug: string;
  localized?: FdsBodyAtlasAreaCanonicalLocalizedItem[];
}

export interface FdsBodyAtlasAreaCanonicalLocalizedItem {
  lang: string;
  /** Schema: minLength 1. */
  name: string;
  /** Schema: minLength 1. */
  description?: string;
  /** Schema: uniqueItems true. Items: minLength 1. */
  aliases?: string[];
}

export interface FdsBodyAtlasAreaBinding {
  viewId: string;
  selector: string;
}
