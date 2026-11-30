// Generated from FDS release 1.6.0 by scripts/generate.ts. Do not edit.
// Regenerate with: npm run generate, in packages/fds-models.

import type { FdsCanonical, FdsFxe, FdsFxm, FdsFxmg, FdsMedia, FdsMetadata, FdsMetricUnit } from './shared.generated.js';

/** The pinned `$id` of the exercise schema and the entity schema version it names. */
export const FDS_EXERCISE_SCHEMA = {
  id: 'https://spec.vitness.me/schemas/exercises/v1.2.0/exercise.schema.json',
  version: '1.2.0',
} as const;

/** FDS Exercise (v1.2.0) */
export interface FdsExercise {
  /** Schema: pattern `^[0-9]+\.[0-9]+\.[0-9]+$`. */
  schemaVersion: string;
  exerciseId: string;
  fxi?: FdsFxi;
  canonical: FdsCanonical;
  classification: FdsExerciseClassification;
  targets: FdsExerciseTargets;
  equipment?: FdsExerciseEquipment;
  loading?: FdsExerciseLoading;
  constraints?: FdsExerciseConstraints;
  relations?: FdsExerciseRelation[];
  metrics: FdsExerciseMetrics;
  media?: FdsMedia;
  attributes?: Record<string, unknown>;
  extensions?: Record<string, unknown>;
  metadata: FdsMetadata;
}

export interface FdsExerciseClassification {
  exerciseType: string;
  movement: FdsMovement;
  mechanics: FdsMechanics;
  force: FdsForce;
  level: FdsLevel;
  /** Default: `false`. */
  unilateral?: boolean;
  kineticChain?: FdsKineticChain;
  tags?: string[];
  taxonomyRefs?: FdsExerciseClassificationTaxonomyRef[];
}

export interface FdsExerciseClassificationTaxonomyRef {
  /** Schema: format uri-reference. */
  registry: string;
  id: string;
  label?: string;
}

export interface FdsExerciseTargets {
  /** Schema: minItems 1. */
  primary: FdsMuscleRef[];
  secondary?: FdsMuscleRef[];
}

export interface FdsExerciseEquipment {
  required?: FdsEquipmentRef[];
  optional?: FdsEquipmentRef[];
}

export interface FdsExerciseConstraints {
  contraindications?: string[];
  prerequisites?: string[];
  progressions?: string[];
  regressions?: string[];
  environment?: string[];
}

export interface FdsExerciseRelation {
  type: FdsRelationTypes;
  targetId: string;
  /** Schema: minimum 0; maximum 1. */
  confidence?: number;
  notes?: string;
}

export interface FdsExerciseMetrics {
  primary: FdsMetricRef;
  /** Schema: uniqueItems true. */
  secondary?: FdsMetricRef[];
}

export interface FdsEquipmentRef {
  id: string;
  slug?: string;
  name: string;
  fxe?: FdsFxe;
  abbreviation?: string;
  categories?: string[];
  aliases?: string[];
}

/** How a movement accepts external load. Increments are a property of the implement and live on equipment, not here. */
export interface FdsExerciseLoading {
  /** Whether the movement can carry external load at all. */
  externalLoad?: FdsExerciseLoadingExternalLoad;
  /**
   * Load may be negative — assistance reduces effective bodyweight (assisted pull-up, band-assisted dip).
   *
   * Default: `false`.
   */
  assisted?: boolean;
  /**
   * Left and right sides can be loaded independently.
   *
   * Default: `false`.
   */
  asymmetric?: boolean;
}

export const FDS_EXERCISE_LOADING_EXTERNAL_LOAD_VALUES = [
  'none',
  'optional',
  'required',
] as const;
export type FdsExerciseLoadingExternalLoad = (typeof FDS_EXERCISE_LOADING_EXTERNAL_LOAD_VALUES)[number];

export const FDS_FORCE_VALUES = [
  'push',
  'pull',
  'static',
  'mixed',
] as const;
export type FdsForce = (typeof FDS_FORCE_VALUES)[number];

/**
 * The exercise's structural key: how the body moves, its position and what it moves with, in codes FDS publishes. Optional; the pattern checks the header only. See https://spec.vitness.me/docs/core-concepts/structural-keys/exercise-key
 *
 * Schema: pattern `^FXI=1\.0[SN]/`.
 */
export type FdsFxi = string;

/** Default: `"mixed"`. */
export const FDS_KINETIC_CHAIN_VALUES = [
  'open',
  'closed',
  'mixed',
] as const;
export type FdsKineticChain = (typeof FDS_KINETIC_CHAIN_VALUES)[number];

export const FDS_LEVEL_VALUES = [
  'beginner',
  'intermediate',
  'advanced',
] as const;
export type FdsLevel = (typeof FDS_LEVEL_VALUES)[number];

export const FDS_MECHANICS_VALUES = [
  'compound',
  'isolation',
] as const;
export type FdsMechanics = (typeof FDS_MECHANICS_VALUES)[number];

export interface FdsMetricRef {
  type: FdsMetricType;
  unit: FdsMetricUnit;
}

export const FDS_METRIC_TYPE_VALUES = [
  'reps',
  'weight',
  'duration',
  'distance',
  'speed',
  'pace',
  'power',
  'heartRate',
  'steps',
  'calories',
  'height',
  'tempo',
  'rpe',
  'rir',
  'percent1RM',
  'percentBodyweight',
  'velocity',
  'cadence',
  'rounds',
  'sets',
  'rest',
  'incline',
  'resistanceLevel',
  'oneRepMax',
] as const;
export type FdsMetricType = (typeof FDS_METRIC_TYPE_VALUES)[number];

export const FDS_MOVEMENT_VALUES = [
  'squat',
  'hinge',
  'lunge',
  'push-horizontal',
  'push-vertical',
  'pull-horizontal',
  'pull-vertical',
  'carry',
  'core-anti-extension',
  'core-anti-rotation',
  'rotation',
  'locomotion',
  'isolation',
  'other',
] as const;
export type FdsMovement = (typeof FDS_MOVEMENT_VALUES)[number];

export interface FdsMuscleRef {
  id: string;
  slug?: string;
  name: string;
  categoryId: string;
  fxm?: FdsFxm;
  fxmg?: FdsFxmg;
  aliases?: string[];
}

export const FDS_RELATION_TYPES_VALUES = [
  'alternate',
  'variation',
  'substitute',
  'progression',
  'regression',
  'equipmentVariant',
  'accessory',
  'mobilityPrep',
  'similarPattern',
  'unilateralPair',
  'contralateralPair',
] as const;
export type FdsRelationTypes = (typeof FDS_RELATION_TYPES_VALUES)[number];
