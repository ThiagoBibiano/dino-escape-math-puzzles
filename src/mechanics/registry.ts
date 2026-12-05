/**
 * Registro das mecânicas: id → definição. Ninguém edita este arquivo: toda pasta de src/mechanics/ com
 * index.ts entra sozinha, e as que começam com "_" (como o modelo) ficam de fora. Do lado do Node, o par
 * é tools/mechanic-catalog.ts, que lê os logic.ts com a mesma regra (ADR-012).
 */
import type { AnyMechanicDef } from './types.ts';

/** Indexa os módulos encontrados ("./<pasta>/index.ts" → export `mechanic`) pelo id. */
export function buildRegistry<T extends { readonly id: string }>(
  modules: Readonly<Record<string, T | undefined>>,
): ReadonlyMap<string, T> {
  const registry = new Map<string, T>();
  for (const [path, def] of Object.entries(modules)) {
    const folder = path.split('/').at(-2);
    if (def === undefined) throw new Error(`${path}: exporte a mecânica como "mechanic"`);
    if (def.id !== folder) throw new Error(`${path}: o id "${def.id}" precisa ser "${folder}"`);
    registry.set(def.id, def);
  }
  return registry;
}

export const mechanics = buildRegistry(
  import.meta.glob<AnyMechanicDef>(['./*/index.ts', '!./_*/index.ts'], {
    eager: true,
    import: 'mechanic',
  }),
);
