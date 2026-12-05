/**
 * Contrato que toda mecânica cumpre (PEDAGOGIA §4–5, ADR-004), verificado com 500 sementes.
 * contract.test.ts o aplica a todas as pastas de src/mechanics/, inclusive ao modelo (_template).
 * Só os testes importam este arquivo.
 */
import fc from 'fast-check';
import { expect } from 'vitest';
import { createRng } from '../engine/rng.ts';
import { GUESS_CHANCE_LIMIT, LEVELS, type MechanicLogic } from './types.ts';

export const CONTRACT_SEEDS = 500;

export function expectMechanicContract<P, I, A>(logic: MechanicLogic<P, I, A>): void {
  for (const level of LEVELS) {
    expect(logic.params.safeParse(logic.levels[level]).success, `params do nível ${level}`).toBe(
      true,
    );
  }
  fc.assert(
    fc.property(fc.integer(), fc.constantFrom(...LEVELS), (seed, level) => {
      const params = logic.levels[level];
      const instance = logic.generate(createRng(seed), params);
      expect(logic.generate(createRng(seed), params), 'mesma semente, mesma instância').toEqual(
        instance,
      );

      const answer = logic.solve(instance);
      expect(logic.check(instance, answer), 'solve() precisa passar no check()').toBe(true);
      expect(logic.diagnose?.(instance, answer), 'resposta certa não é erro comum').toBeUndefined();

      const chance = logic.guessChance(instance);
      expect(chance, 'guessChance > 0').toBeGreaterThan(0);
      expect(chance, 'contrato anti-chute').toBeLessThanOrEqual(GUESS_CHANCE_LIMIT);
      expect(logic.expectedTimeMs(instance), 'expectedTimeMs > 0').toBeGreaterThan(0);

      const ladder = logic.hints(instance, createRng(seed + 1));
      expect(ladder.map((hint) => hint.kind)).toEqual(['focus', 'strategy', 'concrete', 'example']);
      expect(ladder[3].example, 'o exemplo resolvido usa outros números').not.toEqual(instance);

      const steps = logic.guided(instance);
      expect(steps.length, 'o Modo Pensar tem pelo menos um passo').toBeGreaterThan(0);
      for (const { answer: stepAnswer } of steps) {
        const typeable = Number.isInteger(stepAnswer) && stepAnswer >= 0;
        expect(typeable, `passo do Modo Pensar com resposta ${stepAnswer}`).toBe(true);
      }
    }),
    { numRuns: CONTRACT_SEEDS },
  );
}
