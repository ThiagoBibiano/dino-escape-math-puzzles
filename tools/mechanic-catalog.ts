/**
 * As mecânicas vistas do Node: lê src/mechanics/<id>/logic.ts, porque o Node não carrega a View (.tsx).
 * É o par de src/mechanics/registry.ts e segue a mesma regra: pastas que começam com "_" ficam de fora
 * (ADR-012).
 */
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { AnyMechanicLogic } from '../src/mechanics/types.ts';

export const MECHANICS_DIR = fileURLToPath(new URL('../src/mechanics/', import.meta.url));

const FUNCTIONS = [
  'generate',
  'check',
  'solve',
  'guessChance',
  'expectedTimeMs',
  'hints',
  'guided',
];

function isMechanicLogic(value: unknown): value is AnyMechanicLogic {
  if (typeof value !== 'object' || value === null) return false;
  const fields = new Map(Object.entries(value));
  const params = fields.get('params');
  return (
    typeof fields.get('id') === 'string' &&
    typeof fields.get('levels') === 'object' &&
    typeof params === 'object' &&
    params !== null &&
    'safeParse' in params &&
    FUNCTIONS.every((name) => typeof fields.get(name) === 'function')
  );
}

/** Pastas de mecânica registráveis (sem "_"), em ordem alfabética. */
export function mechanicFolders(dir = MECHANICS_DIR): string[] {
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('_'))
    .map((entry) => entry.name)
    .sort();
}

/** id → lógica de cada mecânica. Falha com mensagem clara se uma pasta não seguir o modelo. */
export async function loadMechanicCatalog(
  dir = MECHANICS_DIR,
): Promise<Map<string, AnyMechanicLogic>> {
  const catalog = new Map<string, AnyMechanicLogic>();
  for (const folder of mechanicFolders(dir)) {
    const file = join(dir, folder, 'logic.ts');
    const where = `src/mechanics/${folder}/logic.ts`;
    if (!existsSync(file)) throw new Error(`${where}: arquivo não encontrado`);
    const module: unknown = await import(pathToFileURL(file).href);
    const logic =
      typeof module === 'object' && module !== null ? Reflect.get(module, 'logic') : null;
    if (!isMechanicLogic(logic)) throw new Error(`${where}: exporte a lógica como "logic"`);
    if (logic.id !== folder)
      throw new Error(`${where}: o id "${logic.id}" precisa ser "${folder}"`);
    catalog.set(folder, logic);
  }
  return catalog;
}
