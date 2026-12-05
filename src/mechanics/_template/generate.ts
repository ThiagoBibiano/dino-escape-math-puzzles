/**
 * Parâmetros, níveis e gerador de `mechanic-template`.
 * O modelo é "quanto é a + b?" com a resposta digitada: troque pelo enigma da ficha em docs/ENIGMAS.md.
 */
import { z } from 'zod';
import type { Rng } from '../../engine/rng.ts';
import type { Level } from '../types.ts';

/** O que muda de um nível para outro. Os `params` do room.json podem sobrescrever estes campos. */
export const params = z.strictObject({
  /** Maior total possível. */
  max: z.int().min(10),
});
export type Params = z.infer<typeof params>;

/** Trajetória de dificuldade (CURRICULO §2): no N1 o manipulável fica aberto; no N5 ele vira dica. */
export const levels: Readonly<Record<Level, Params>> = {
  1: { max: 10 },
  2: { max: 20 },
  3: { max: 50 },
  4: { max: 100 },
  5: { max: 500 },
};

/** Uma instância: tudo o que a View desenha e o check confere. Só dados, sem funções. */
export interface Instance {
  readonly a: number;
  readonly b: number;
  /** A resposta é digitada de 0 a 2 × max. É esse espaço que define a chance de chute. */
  readonly max: number;
}

/** PURA: sem DOM e sem Math.random. A mesma semente gera a mesma instância. */
export function generate(rng: Rng, { max }: Params): Instance {
  const a = rng.int(0, max);
  return { a, b: rng.int(0, max - a), max };
}
