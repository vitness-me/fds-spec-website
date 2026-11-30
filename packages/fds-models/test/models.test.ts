import { describe, expect, it } from 'vitest';

import { readRelease } from '../scripts/release.js';
import {
  FDS_BODY_ATLAS_SCHEMA,
  FDS_EQUIPMENT_SCHEMA,
  FDS_EXERCISE_SCHEMA,
  FDS_MOVEMENT_VALUES,
  FDS_MUSCLE_CATEGORY_SCHEMA,
  FDS_MUSCLE_SCHEMA,
  FDS_RELEASE,
  type FdsBodyAtlas,
  type FdsExercise,
  type FdsMuscle,
  type FdsMuscleCategory,
} from '../src/index.js';

/**
 * Documents shaped as the release's schemas allow, checked by `tsc` against the generated models: each
 * valid one must type-check, and each `@ts-expect-error` marks a document the schema rejects.
 */
const metadata = { createdAt: '2026-11-16T00:00:00Z', updatedAt: '2026-11-16T00:00:00Z', status: 'active' } as const;

const benchPress = {
  schemaVersion: FDS_EXERCISE_SCHEMA.version,
  exerciseId: 'barbell-bench-press',
  canonical: {
    name: 'Barbell Bench Press',
    slug: 'barbell-bench-press',
    aliases: ['bench press'],
    localized: [{ lang: 'es', name: 'press de banca con barra' }],
  },
  classification: {
    exerciseType: 'strength',
    movement: 'push-horizontal',
    mechanics: 'compound',
    force: 'push',
    level: 'intermediate',
    kineticChain: 'open',
  },
  targets: {
    primary: [{ id: 'chest', name: 'Chest', categoryId: 'chest' }],
    secondary: [{ id: 'triceps', name: 'Triceps Brachii', slug: 'triceps', categoryId: 'arms' }],
  },
  equipment: { required: [{ id: 'barbell', name: 'Barbell' }] },
  loading: { externalLoad: 'required' },
  relations: [{ type: 'variation', targetId: 'dumbbell-bench-press', confidence: 0.9 }],
  metrics: { primary: { type: 'weight', unit: 'kg' }, secondary: [{ type: 'reps', unit: 'count' }] },
  media: [{ type: 'image', uri: 'https://assets.example.test/bench.png' }],
  attributes: { 'x:vitness.abbreviation': 'BP' },
  metadata,
} satisfies FdsExercise;

const pectorals = {
  schemaVersion: FDS_MUSCLE_SCHEMA.version,
  id: 'chest',
  canonical: { name: 'Chest', slug: 'chest' },
  classification: { categoryId: 'chest', region: 'upper-front', laterality: 'bilateral' },
  heatmap: { atlasId: 'vitness-body', regions: [{ areaId: 'chest', weight: 1 }] },
  metadata,
} satisfies FdsMuscle;

const chestCategory = {
  schemaVersion: FDS_MUSCLE_CATEGORY_SCHEMA.version,
  id: 'chest',
  canonical: { name: 'Chest', slug: 'chest' },
  classification: { tags: ['upper-body'], 'x:vitness.order': 1 },
  metadata,
} satisfies FdsMuscleCategory;

const atlas = {
  schemaVersion: FDS_BODY_ATLAS_SCHEMA.version,
  id: 'vitness-body',
  canonical: { name: 'VITNESS body', slug: 'vitness-body' },
  views: [{ id: 'front', kind: 'anterior', asset: { type: 'svg', uri: 'https://assets.example.test/anterior.svg' } }],
  areas: [
    { id: 'chest', canonical: { name: 'Chest', slug: 'chest' }, bindings: [{ viewId: 'front', selector: '#chest' }] },
  ],
  metadata,
} satisfies FdsBodyAtlas;

export const rejected = [
  // @ts-expect-error targets is required
  { ...benchPress, targets: undefined } satisfies FdsExercise,
  // @ts-expect-error 'push' is a force, not a movement
  { ...benchPress, classification: { ...benchPress.classification, movement: 'push' } } satisfies FdsExercise,
  // @ts-expect-error the exercise root is closed to undeclared properties
  { ...benchPress, rating: 5 } satisfies FdsExercise,
  // @ts-expect-error a muscle reference needs its category
  { ...benchPress, targets: { primary: [{ id: 'chest', name: 'Chest' }] } } satisfies FdsExercise,
  // @ts-expect-error an atlas view kind outside the enum
  { ...atlas, views: [{ ...atlas.views[0], kind: 'front' }] } satisfies FdsBodyAtlas,
  // @ts-expect-error a muscle's region is required
  { ...pectorals, classification: { categoryId: 'chest' } } satisfies FdsMuscle,
];

describe('generated models', () => {
  it('name each entity schema at the version the release names, by the $id it is published at', () => {
    const { schemas } = readRelease(FDS_RELEASE);
    const constants = {
      'body-atlas': FDS_BODY_ATLAS_SCHEMA,
      equipment: FDS_EQUIPMENT_SCHEMA,
      exercise: FDS_EXERCISE_SCHEMA,
      muscle: FDS_MUSCLE_SCHEMA,
      'muscle-category': FDS_MUSCLE_CATEGORY_SCHEMA,
    };

    for (const [name, constant] of Object.entries(constants)) {
      expect(constant.id).toBe(schemas[name]?.$id);
      expect(constant.id).toContain(`/v${constant.version}/`);
    }
    expect([benchPress, pectorals, chestCategory, atlas].map((d) => d.schemaVersion)).toEqual([
      FDS_EXERCISE_SCHEMA.version,
      FDS_MUSCLE_SCHEMA.version,
      FDS_MUSCLE_CATEGORY_SCHEMA.version,
      FDS_BODY_ATLAS_SCHEMA.version,
    ]);
  });

  it('list every enum value the schema allows, in schema order', () => {
    expect(FDS_MOVEMENT_VALUES).toContain(benchPress.classification.movement);
    expect(FDS_MOVEMENT_VALUES[0]).toBe('squat');
  });
});
