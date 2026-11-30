/**
 * Turns the JSON Schemas of one FDS release into TypeScript source.
 *
 * Pure: schemas in, file contents out. `generate.ts` does the file IO, and the
 * drift test calls this directly to compare its output with the committed files.
 *
 * It types only the JSON Schema subset the FDS entity schemas use and throws on
 * any other keyword, so a schema change the generator cannot express fails the
 * generation instead of producing a looser type.
 */

export type JsonSchema = { [keyword: string]: unknown };

/** Validation keywords TypeScript cannot express; they reach the doc comment, not the type. */
const VALIDATION = ['pattern', 'format', 'minLength', 'minItems', 'uniqueItems', 'minimum', 'maximum', 'exclusiveMinimum'];
const ANNOTATIONS = ['$id', '$schema', 'title', 'description', 'default'];
const STRUCTURE = ['type', 'properties', 'required', 'additionalProperties', 'items', 'enum', '$ref'];
const SUPPORTED = new Set([...VALIDATION, ...ANNOTATIONS, ...STRUCTURE]);
const PRIMITIVES: Record<string, string> = { string: 'string', number: 'number', integer: 'number', boolean: 'boolean' };

const SHARED = 'shared';
const DEF_PREFIX = '#/$defs/';
const VERSION_SEGMENT = /\/v([0-9]+\.[0-9]+\.[0-9]+)(?=\/|$)/g;

const pascal = (name: string) => name.replace(/(^|[-_.:\s])([a-z0-9])/gi, (_, __, c: string) => c.toUpperCase());
const constant = (typeName: string) => typeName.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toUpperCase();
const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;
const quote = (value: string) => `'${JSON.stringify(value).slice(1, -1).replace(/\\"/g, '"').replace(/'/g, "\\'")}'`;
const propertyKey = (name: string) => (IDENTIFIER.test(name) ? name : quote(name));
const singular = (typeName: string) =>
  typeName.endsWith('ies') ? `${typeName.slice(0, -3)}y` : typeName.endsWith('s') ? typeName.slice(0, -1) : `${typeName}Item`;
const typeNameOfDef = (def: string) => `Fds${pascal(def)}`;

/** JSON with object keys sorted, so two definitions compare by content rather than key order. */
function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (value !== null && typeof value === 'object')
    return `{${Object.keys(value)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${canonicalJson((value as JsonSchema)[k])}`)
      .join(',')}}`;
  return JSON.stringify(value);
}

const rulesOf = (schema: JsonSchema) =>
  VALIDATION.filter((k) => k in schema).map((k) => (k === 'pattern' ? `pattern \`${String(schema[k])}\`` : `${k} ${String(schema[k])}`));

/** Doc comment lines: the description, then the validation keywords (the array's, then its items'), then the default. */
function docLines(schema: JsonSchema): string[] {
  const lines = typeof schema.description === 'string' ? [schema.description] : [];
  const rules = rulesOf(schema);
  const itemRules = typeof schema.items === 'object' && schema.items !== null ? rulesOf(schema.items as JsonSchema) : [];
  const tail: string[] = [];
  if (rules.length > 0) tail.push(`Schema: ${rules.join('; ')}.`);
  if (itemRules.length > 0) tail.push(`Items: ${itemRules.join('; ')}.`);
  if ('default' in schema) tail.push(`Default: \`${JSON.stringify(schema.default)}\`.`);
  if (tail.length > 0) {
    if (lines.length > 0) lines.push('');
    lines.push(tail.join(' '));
  }
  return lines;
}

function docComment(text: string[], indent: string): string {
  const lines = text.map((l) => l.replaceAll('*/', '*\\/'));
  if (lines.length === 0) return '';
  if (lines.length === 1) return `${indent}/** ${lines[0]} */\n`;
  return `${indent}/**\n${lines.map((l) => (l ? `${indent} * ${l}` : `${indent} *`)).join('\n')}\n${indent} */\n`;
}

interface Module {
  declarations: string[];
  sharedImports: Set<string>;
}

const newModule = (): Module => ({ declarations: [], sharedImports: new Set() });
const defsOf = (schema: JsonSchema) => (schema.$defs ?? {}) as Record<string, JsonSchema>;

/**
 * Generates the models of one FDS release.
 *
 * @param release The release the schemas belong to, such as `1.5.0`; emitted as `FDS_RELEASE`.
 * @param schemas Each entity schema keyed by its file's base name, such as `body-atlas`.
 * @returns File contents keyed by file name: `<entity>.generated.ts` per schema,
 *   `shared.generated.ts` for definitions two or more schemas declare identically, and `index.ts`.
 */
export function generateModels(release: string, schemas: Record<string, JsonSchema>): Record<string, string> {
  const entities = Object.keys(schemas).sort();
  const defsOfEntity = (entity: string) => defsOf(schemas[entity] ?? {});
  const shared = newModule();
  const modules = new Map(entities.map((e) => [e, newModule()]));
  const emitted = new Set<string>();

  // A definition two schemas declare is emitted once, in the shared module, and must read the same in both.
  const defOwners = new Map<string, { entity: string; json: string; count: number }>();
  for (const entity of entities) {
    for (const [def, schema] of Object.entries(defsOfEntity(entity))) {
      const json = canonicalJson(schema);
      const seen = defOwners.get(def);
      if (!seen) defOwners.set(def, { entity, json, count: 1 });
      else if (seen.json !== json) throw new Error(`$defs/${def} differs between ${seen.entity} and ${entity}.`);
      else seen.count++;
    }
  }
  const isShared = (def: string) => (defOwners.get(def)?.count ?? 0) > 1;

  /** Claims an exported identifier, refusing one that is invalid or already taken. */
  function claim(name: string, at: string) {
    if (!IDENTIFIER.test(name)) throw new Error(`${at}: ${name} is not a valid identifier.`);
    if (emitted.has(name)) throw new Error(`${at}: ${name} is generated twice; rename one of the schemas' definitions.`);
    emitted.add(name);
  }

  /** Claims `name` and its place in `module`; the returned setter fills in the declaration, so a parent precedes its children. */
  function reserve(module: Module, name: string, at: string): (declaration: string) => void {
    claim(name, at);
    const slot = module.declarations.push('') - 1;
    return (declaration) => {
      module.declarations[slot] = declaration;
    };
  }

  function check(schema: JsonSchema, at: string) {
    for (const keyword of Object.keys(schema))
      if (!SUPPORTED.has(keyword)) throw new Error(`${at}: unsupported JSON Schema keyword "${keyword}".`);
  }

  /**
   * The TypeScript type of `schema`, declaring any named type it needs in `module`. A named type
   * carries the schema's doc comment only when `documented`; an inline one is documented on its property.
   */
  function typeOf(schema: JsonSchema, name: string, module: Module, entity: string, at: string, documented = false): string {
    check(schema, at);
    const doc = documented ? docComment(docLines(schema), '') : '';

    if (typeof schema.$ref === 'string') {
      if (Object.keys(schema).some((k) => k !== '$ref' && k !== 'description'))
        throw new Error(`${at}: a $ref may only carry a description beside it.`);
      if (!schema.$ref.startsWith(DEF_PREFIX)) throw new Error(`${at}: unsupported $ref "${schema.$ref}".`);
      const def = schema.$ref.slice(DEF_PREFIX.length);
      if (!(def in defsOfEntity(entity))) throw new Error(`${at}: $ref "${schema.$ref}" resolves to nothing.`);
      const ref = typeNameOfDef(def);
      if (module === shared && !isShared(def)) throw new Error(`${at}: a shared definition refers to $defs/${def}, which only ${entity} declares.`);
      if (isShared(def) && module !== shared) module.sharedImports.add(ref);
      return ref;
    }

    if (Array.isArray(schema.enum)) {
      if (schema.type !== 'string' || !schema.enum.every((v) => typeof v === 'string'))
        throw new Error(`${at}: only string enums are supported.`);
      const values = schema.enum.map((v) => `  ${quote(v)},`).join('\n');
      const list = `${constant(name)}_VALUES`;
      const declaration = `export const ${list} = [\n${values}\n] as const;\nexport type ${name} = (typeof ${list})[number];`;
      reserve(module, name, at)(`${doc}${declaration}`);
      claim(list, at);
      return name;
    }

    const type = schema.type;
    const primitive = typeof type === 'string' && Object.hasOwn(PRIMITIVES, type) ? PRIMITIVES[type] : undefined;
    if (primitive) return primitive;

    if (type === 'array') {
      if (typeof schema.items !== 'object' || schema.items === null) throw new Error(`${at}: an array needs an items schema.`);
      return `${typeOf(schema.items as JsonSchema, singular(name), module, entity, `${at}/items`)}[]`;
    }

    if (type === 'object') {
      const additional = schema.additionalProperties ?? true;
      if (typeof additional !== 'boolean') throw new Error(`${at}: only a boolean additionalProperties is supported.`);
      const properties = (schema.properties ?? {}) as Record<string, JsonSchema>;
      const required = new Set((schema.required ?? []) as string[]);
      for (const property of required)
        if (!Object.hasOwn(properties, property)) throw new Error(`${at}: required "${property}" is not a declared property.`);
      if (Object.keys(properties).length === 0) return additional ? 'Record<string, unknown>' : 'Record<string, never>';

      const fill = reserve(module, name, at);
      const members = Object.entries(properties).map(([property, child]) => {
        const childType = typeOf(child, `${name}${pascal(property)}`, module, entity, `${at}/properties/${property}`);
        const optional = required.has(property) ? '' : '?';
        return `${docComment(docLines(child), '  ')}  ${propertyKey(property)}${optional}: ${childType};`;
      });
      if (additional) members.push('  [key: string]: unknown;');
      fill(`${doc}export interface ${name} {\n${members.join('\n')}\n}`);
      return name;
    }

    throw new Error(`${at}: unsupported type ${JSON.stringify(type)}.`);
  }

  /** Declares `name` for `schema`: as the interface or enum it generates, or else as an alias of its type. */
  function declareNamed(schema: JsonSchema, name: string, module: Module, entity: string, at: string) {
    const type = typeOf(schema, name, module, entity, at, true);
    if (type !== name) reserve(module, name, at)(`${docComment(docLines(schema), '')}export type ${name} = ${type};`);
  }

  for (const entity of entities) {
    const schema = schemas[entity] ?? {};
    const module = modules.get(entity)!;
    const id = schema.$id;
    const version = typeof id === 'string' ? [...id.matchAll(VERSION_SEGMENT)].at(-1)?.[1] : undefined;
    if (!version) throw new Error(`${entity}: $id carries no v{major}.{minor}.{patch} segment.`);

    const rootName = `Fds${pascal(entity)}`;
    const schemaConst = `${constant(rootName)}_SCHEMA`;
    reserve(module, schemaConst, `${entity}#`)(
      `/** The pinned \`$id\` of the ${entity} schema and the entity schema version it names. */\n` +
        `export const ${schemaConst} = {\n  id: ${quote(id as string)},\n  version: ${quote(version)},\n} as const;`,
    );
    // The root is typed without its $defs, which are declared below, and with its title as its description.
    const root: JsonSchema = Object.fromEntries(Object.entries(schema).filter(([k]) => k !== '$defs' && k !== 'title'));
    if (typeof schema.title === 'string') root.description = schema.title;
    declareNamed(root, rootName, module, entity, `${entity}#`);

    for (const [def, defSchema] of Object.entries(defsOf(schema))) {
      // A shared definition is emitted once, by the first entity that declares it.
      if (isShared(def) && defOwners.get(def)!.entity !== entity) continue;
      declareNamed(defSchema, typeNameOfDef(def), isShared(def) ? shared : module, entity, `${entity}#/$defs/${def}`);
    }
  }

  const header =
    `// Generated from FDS release ${release} by scripts/generate.ts. Do not edit.\n` +
    '// Regenerate with: npm run generate, in packages/fds-models.\n';
  const render = (module: Module) => {
    const imports = [...module.sharedImports].sort();
    const importLine = imports.length > 0 ? `import type { ${imports.join(', ')} } from './${SHARED}.generated.js';\n\n` : '';
    return `${header}\n${importLine}${module.declarations.join('\n\n')}\n`;
  };

  claim('FDS_RELEASE', `${SHARED}`);
  shared.declarations.unshift(`/** The FDS release these models are generated from. */\nexport const FDS_RELEASE = ${quote(release)};`);
  const files: Record<string, string> = { [`${SHARED}.generated.ts`]: render(shared) };
  for (const entity of entities) files[`${entity}.generated.ts`] = render(modules.get(entity)!);
  files['index.ts'] = `${header}\n${[SHARED, ...entities].map((m) => `export * from './${m}.generated.js';`).join('\n')}\n`;
  return files;
}
