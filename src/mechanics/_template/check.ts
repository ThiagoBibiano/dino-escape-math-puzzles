/** Conferência de `mechanic-template`: resposta certa, erro comum, chance de chute e tempo. Tudo PURO. */
import type { MisconceptionId } from '../types.ts';
import type { Instance } from './generate.ts';

/** O que a jogadora responde. */
export type Answer = number;

/** Uma resposta certa (para os testes e o E2E; nunca aparece na tela). */
export const solve = (instance: Instance): Answer => instance.a + instance.b;

export const check = (instance: Instance, answer: Answer): boolean => answer === solve(instance);

/** Erro comum por trás de uma resposta errada: id de content/misconceptions.json (CURRICULO §3). */
export function diagnose(instance: Instance, answer: Answer): MisconceptionId | undefined {
  // 8 + 3 → 10: contou o 8 como o primeiro pulo.
  return answer === solve(instance) - 1 ? 'count-on-off-by-one' : undefined;
}

/**
 * Chance de acertar com uma resposta qualquer que a entrada aceita (PEDAGOGIA §4.1): precisa ser ≤ 0,05.
 * O numpad aceita de 0 a 2 × max, então são 2 × max + 1 respostas possíveis.
 */
export const guessChance = (instance: Instance): number => 1 / (2 * instance.max + 1);

/** Base do detector de chute (PEDAGOGIA §4.3): só "rápida e errada" conta como sinal. */
export const expectedTimeMs = (instance: Instance): number => 15_000 + 50 * instance.max;
