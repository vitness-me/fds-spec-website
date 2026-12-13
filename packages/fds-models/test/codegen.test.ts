import { describe, expect, it } from 'vitest';

import { generateModels, type JsonSchema } from '../scripts/codegen.js';

/** An entity schema shaped like the FDS ones: an `$id` with a version segment, a title and `$defs`. */
function entity(slug: string, version: string, body: JsonSchema): JsonSchema {
  return {
    $id: `https://spec.example.test/schemas/${slug}/v${version}/${slug}.schema.json`,
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    title: `FDS ${slug} (v${version})`,
    type: 'object',
    additionalProperties: false,
    ...body,
  };
}

const status: JsonSchema = { type: 'string', enum: ['draft', 'active'], default: 'active' };

describe('generateModels', () => {
  it('emits an interface per object, marking properties outside `required` optional', () => {
    const out = generateModels('9.9.9', {
      widget: entity('widget', '1.0.0', {
        required: ['id'],
        properties: { id: { type: 'string' }, count: { type: 'integer' }, on: { type: 'boolean' } },
      }),
    });

    expect(out['widget.generated.ts']).toContain(
      ['export interface FdsWidget {', '  id: string;', '  count?: number;', '  on?: boolean;', '}'].join('\n'),
    );
  });

  it('names nested objects after their parent and property, and array items in the singular', () => {
    const out = generateModels('9.9.9', {
      widget: entity('widget', '1.0.0', {
        properties: {
          frame: { type: 'object', additionalProperties: false, properties: { depth: { type: 'number' } } },
          parts: {
            type: 'array',
            items: { type: 'object', additionalProperties: false, properties: { sku: { type: 'string' } } },
          },
          history: {
            type: 'array',
            items: { type: 'object', additionalProperties: false, properties: { at: { type: 'string' } } },
          },
        },
      }),
    });
    const widget = out['widget.generated.ts'];

    expect(widget).toContain('  frame?: FdsWidgetFrame;');
    expect(widget).toContain('export interface FdsWidgetFrame {');
    expect(widget).toContain('  parts?: FdsWidgetPart[];');
    expect(widget).toContain('export interface FdsWidgetPart {');
    expect(widget).toContain('  history?: FdsWidgetHistoryItem[];');
  });

  it('emits a string enum as a const array of its values and a union type derived from it', () => {
    const out = generateModels('9.9.9', {
      widget: entity('widget', '1.0.0', {
        properties: { shape: { $ref: '#/$defs/shape' } },
        $defs: { shape: { type: 'string', enum: ['round', 'flat-top'] } },
      }),
    });
    const widget = out['widget.generated.ts'];

    expect(widget).toContain("export const FDS_SHAPE_VALUES = [\n  'round',\n  'flat-top',\n] as const;");
    expect(widget).toContain('export type FdsShape = (typeof FDS_SHAPE_VALUES)[number];');
    expect(widget).toContain('  shape?: FdsShape;');
  });

  it('gives an open object an index signature, and an object with no properties a record type', () => {
    const out = generateModels('9.9.9', {
      widget: entity('widget', '1.0.0', {
        properties: {
          tags: { type: 'object', additionalProperties: true, properties: { label: { type: 'string' } } },
          attributes: { type: 'object', additionalProperties: true },
        },
      }),
    });
    const widget = out['widget.generated.ts'];

    expect(widget).toContain('export interface FdsWidgetTags {\n  label?: string;\n  [key: string]: unknown;\n}');
    expect(widget).toContain('  attributes?: Record<string, unknown>;');
  });

  it('carries descriptions, defaults and validation keywords into the doc comment', () => {
    const out = generateModels('9.9.9', {
      widget: entity('widget', '1.0.0', {
        properties: {
          weight: { description: 'Share of the load.', type: 'number', minimum: 0, maximum: 1, default: 1 },
        },
      }),
    });

    expect(out['widget.generated.ts']).toContain(
      ['  /**', '   * Share of the load.', '   *', '   * Schema: minimum 0; maximum 1. Default: `1`.', '   */', '  weight?: number;'].join(
        '\n',
      ),
    );
  });

  it('emits a definition two schemas share once, in the shared module, and imports it where used', () => {
    const out = generateModels('9.9.9', {
      gadget: entity('gadget', '2.0.0', { properties: { status: { $ref: '#/$defs/status' } }, $defs: { status } }),
      widget: entity('widget', '1.0.0', { properties: { status: { $ref: '#/$defs/status' } }, $defs: { status } }),
    });

    expect(out['shared.generated.ts']).toContain('export type FdsStatus = (typeof FDS_STATUS_VALUES)[number];');
    expect(out['widget.generated.ts']).not.toContain('export type FdsStatus');
    expect(out['widget.generated.ts']).toContain("import type { FdsStatus } from './shared.generated.js';");
    expect(out['gadget.generated.ts']).toContain("import type { FdsStatus } from './shared.generated.js';");
  });

  it('names the release, and each entity schema with its $id and the version the $id carries', () => {
    const out = generateModels('9.9.9', { widget: entity('widget', '1.2.3', {}) });

    expect(out['shared.generated.ts']).toContain("export const FDS_RELEASE = '9.9.9';");
    expect(out['widget.generated.ts']).toContain(
      [
        'export const FDS_WIDGET_SCHEMA = {',
        "  id: 'https://spec.example.test/schemas/widget/v1.2.3/widget.schema.json',",
        "  version: '1.2.3',",
        '} as const;',
      ].join('\n'),
    );
  });

  it('re-exports every module from the index', () => {
    const out = generateModels('9.9.9', { widget: entity('widget', '1.0.0', {}), gadget: entity('gadget', '1.0.0', {}) });

    expect(out['index.ts']).toContain(
      [
        "export * from './shared.generated.js';",
        "export * from './gadget.generated.js';",
        "export * from './widget.generated.js';",
      ].join('\n'),
    );
  });

  it('is deterministic whatever order the schemas arrive in', () => {
    const a = entity('a-thing', '1.0.0', { properties: { status: { $ref: '#/$defs/status' } }, $defs: { status } });
    const b = entity('b-thing', '1.0.0', { properties: { status: { $ref: '#/$defs/status' } }, $defs: { status } });

    expect(generateModels('1.0.0', { 'a-thing': a, 'b-thing': b })).toEqual(
      generateModels('1.0.0', { 'b-thing': b, 'a-thing': a }),
    );
  });

  it('refuses a keyword it cannot type, naming where it is', () => {
    const schema = entity('widget', '1.0.0', {
      properties: { size: { oneOf: [{ type: 'string' }, { type: 'number' }] } },
    });

    expect(() => generateModels('9.9.9', { widget: schema })).toThrow(
      'widget#/properties/size: unsupported JSON Schema keyword "oneOf"',
    );
  });

  it('refuses a $ref outside the document', () => {
    const schema = entity('widget', '1.0.0', {
      properties: { size: { $ref: 'https://elsewhere.test/size.json' } },
    });

    expect(() => generateModels('9.9.9', { widget: schema })).toThrow('widget#/properties/size: unsupported $ref');
  });

  it('refuses two schemas that define the same name differently', () => {
    const other: JsonSchema = { type: 'string', enum: ['draft', 'retired'] };

    expect(() =>
      generateModels('9.9.9', {
        gadget: entity('gadget', '1.0.0', { $defs: { status } }),
        widget: entity('widget', '1.0.0', { $defs: { status: other } }),
      }),
    ).toThrow('$defs/status differs between gadget and widget');
  });

  it('refuses two types that would get the same name', () => {
    const schema = entity('widget', '1.0.0', {
      properties: { frame: { type: 'object', additionalProperties: false, properties: { depth: { type: 'number' } } } },
      $defs: { widgetFrame: { type: 'object', additionalProperties: false, properties: { depth: { type: 'number' } } } },
    });

    expect(() => generateModels('9.9.9', { widget: schema })).toThrow('FdsWidgetFrame is generated twice');
  });

  it('singularises a -ies array into -y', () => {
    const out = generateModels('9.9.9', {
      widget: entity('widget', '1.0.0', {
        properties: {
          categories: {
            type: 'array',
            items: { type: 'object', additionalProperties: false, properties: { id: { type: 'string' } } },
          },
        },
      }),
    });

    expect(out['widget.generated.ts']).toContain('  categories?: FdsWidgetCategory[];');
  });

  it('documents the validation keywords of an array of primitives under Items', () => {
    const out = generateModels('9.9.9', {
      widget: entity('widget', '1.0.0', {
        properties: { aliases: { type: 'array', uniqueItems: true, items: { type: 'string', minLength: 1 } } },
      }),
    });

    expect(out['widget.generated.ts']).toContain('  /** Schema: uniqueItems true. Items: minLength 1. */\n  aliases?: string[];');
  });

  it('declares an entity with no properties as a record type', () => {
    const out = generateModels('9.9.9', { widget: entity('widget', '1.0.0', {}) });

    expect(out['widget.generated.ts']).toContain('export type FdsWidget = Record<string, never>;');
  });

  it('escapes string literals so any enum value stays valid source', () => {
    const out = generateModels('9.9.9', {
      widget: entity('widget', '1.0.0', { $defs: { mark: { type: 'string', enum: ["it's", 'line\nbreak'] } } }),
    });

    expect(out['widget.generated.ts']).toContain("  'it\\'s',\n  'line\\nbreak',");
  });

  it('refuses a $ref with sibling keywords, which it would otherwise drop', () => {
    const schema = entity('widget', '1.0.0', {
      properties: { status: { $ref: '#/$defs/status', enum: ['active'] } },
      $defs: { status },
    });

    expect(() => generateModels('9.9.9', { widget: schema })).toThrow(
      'widget#/properties/status: a $ref may only carry a description beside it',
    );
  });

  it('refuses a required property the schema never declares', () => {
    const schema = entity('widget', '1.0.0', { required: ['id'], properties: { label: { type: 'string' } } });

    expect(() => generateModels('9.9.9', { widget: schema })).toThrow('widget#: required "id" is not a declared property');
  });

  it('refuses a required name that only an object prototype has', () => {
    const schema = entity('widget', '1.0.0', { required: ['constructor'] });

    expect(() => generateModels('9.9.9', { widget: schema })).toThrow('widget#: required "constructor" is not a declared property');
  });

  it('keeps a comment terminator inside a doc comment from closing it', () => {
    const out = generateModels('9.9.9', {
      widget: entity('widget', '1.0.0', { properties: { names: { type: 'array', items: { type: 'string', pattern: 'a*/b' } } } }),
    });

    expect(out['widget.generated.ts']).toContain('  /** Items: pattern `a*\\/b`. */\n  names?: string[];');
  });

  it('refuses $defs below the root', () => {
    const schema = entity('widget', '1.0.0', {
      properties: {
        frame: { type: 'object', properties: { depth: { type: 'number' } }, $defs: { bad: { type: 'string' } } },
      },
    });

    expect(() => generateModels('9.9.9', { widget: schema })).toThrow(
      'widget#/properties/frame: unsupported JSON Schema keyword "$defs"',
    );
  });

  it('refuses a definition name that is no valid identifier', () => {
    const schema = entity('widget', '1.0.0', { $defs: { 'foo/bar': { type: 'string' } } });

    expect(() => generateModels('9.9.9', { widget: schema })).toThrow('widget#/$defs/foo/bar: FdsFoo/bar is not a valid identifier');
  });

  it('refuses two enums whose value lists would get the same name', () => {
    const schema = entity('widget', '1.0.0', {
      $defs: { fooBar: { type: 'string', enum: ['a'] }, fooBAR: { type: 'string', enum: ['b'] } },
    });

    expect(() => generateModels('9.9.9', { widget: schema })).toThrow('FDS_FOO_BAR_VALUES is generated twice');
  });

  it('refuses an entity schema whose $id carries no version', () => {
    const schema = { ...entity('widget', '1.0.0', {}), $id: 'https://spec.example.test/widget.schema.json' };

    expect(() => generateModels('9.9.9', { widget: schema })).toThrow('widget: $id carries no v{major}.{minor}.{patch} segment');
  });
});
