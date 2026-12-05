import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { createRng } from '../engine/rng';
import {
  type ConcreteHint,
  defineMechanic,
  type ExampleHint,
  type FocusHint,
  GUESS_CHANCE_LIMIT,
  type HintLadder,
  LEVELS,
  type SkillId,
  type StrategyHint,
} from './types';

// Mecânica mínima ("quanto é a + b?") que prova que o contrato é utilizável. A resposta é digitada
// num numpad que aceita de 0 a 2 × max, e é esse espaço que define a chance de chute.
const paramsSchema = z.object({ max: z.number().int().min(10) });
type SumParams = z.infer<typeof paramsSchema>;

interface SumInstance {
  readonly a: number;
  readonly b: number;
  readonly max: number;
}

const sumDummy = defineMechanic<SumParams, SumInstance, number>({
  id: 'sum-dummy',
  skills: ['EF02MA05'],
  params: paramsSchema,
  levels: { 1: { max: 10 }, 2: { max: 20 }, 3: { max: 50 }, 4: { max: 100 }, 5: { max: 500 } },
  generate: (rng, { max }) => {
    const a = rng.int(0, max);
    return { a, b: rng.int(0, max - a), max };
  },
  check: (instance, answer) => answer === instance.a + instance.b,
  diagnose: (instance, answer) =>
    answer === instance.a + instance.b + 1 ? 'count-on-off-by-one' : undefined,
  guessChance: (instance) => 1 / (2 * instance.max + 1),
  expectedTimeMs: () => 20_000,
  hints: (instance, rng) => [
    { kind: 'focus', line: 'line:test.focus', targets: ['a', 'b'] },
    { kind: 'strategy', line: 'line:test.strategy' },
    { kind: 'concrete', line: 'line:test.concrete' },
    {
      kind: 'example',
      line: 'line:test.example',
      example: { a: rng.int(0, 9), b: rng.int(0, 9), max: instance.max },
    },
  ],
  guided: (instance) => [
    { line: 'line:test.guided.first', answer: instance.a },
    {
      line: { id: 'line:test.guided.total', vars: { a: instance.a } },
      answer: instance.a + instance.b,
    },
  ],
  View: () => null,
});

describe('contrato de mecânica', () => {
  it('a mecânica de exemplo cumpre o contrato em todos os níveis', () => {
    fc.assert(
      fc.property(fc.integer(), fc.constantFrom(...LEVELS), (seed, level) => {
        const params = sumDummy.levels[level];
        expect(sumDummy.params.safeParse(params).success).toBe(true);

        const instance = sumDummy.generate(createRng(seed), params);
        const solution = instance.a + instance.b;
        expect(sumDummy.check(instance, solution)).toBe(true);
        expect(sumDummy.check(instance, solution + 1)).toBe(false);
        expect(sumDummy.guessChance(instance)).toBeLessThanOrEqual(GUESS_CHANCE_LIMIT);

        const ladder = sumDummy.hints(instance, createRng(seed + 1));
        expect(ladder.map((hint) => hint.kind)).toEqual([
          'focus',
          'strategy',
          'concrete',
          'example',
        ]);
        expect(sumDummy.guided(instance).at(-1)?.answer).toBe(solution);
      }),
      { numRuns: 500 },
    );
  });

  it('gera a mesma instância a partir da mesma semente', () => {
    const params = sumDummy.levels[3];
    expect(sumDummy.generate(createRng(99), params)).toEqual(
      sumDummy.generate(createRng(99), params),
    );
  });

  it('SkillId aceita só códigos BNCC de matemática dos anos iniciais', () => {
    const valid: SkillId[] = ['EF02MA06', 'EF02MA06.add-regroup', 'EF03MA01'];
    // @ts-expect-error é de Língua Portuguesa, não de Matemática
    const portuguese: SkillId = 'EF02LP01';
    // @ts-expect-error 6º ano está fora dos anos iniciais
    const laterYear: SkillId = 'EF06MA01';
    expect([...valid, portuguese, laterYear]).toHaveLength(5);
  });

  it('a escada de dicas só aceita a ordem da PEDAGOGIA §5', () => {
    const focus: FocusHint = { kind: 'focus', line: 'line:x', targets: [] };
    const strategy: StrategyHint = { kind: 'strategy', line: 'line:x' };
    const concrete: ConcreteHint = { kind: 'concrete', line: 'line:x' };
    const example: ExampleHint<number> = { kind: 'example', line: 'line:x', example: 1 };

    const ladder: HintLadder<number> = [focus, strategy, concrete, example];
    // @ts-expect-error estratégia antes do foco quebra a escada
    const outOfOrder: HintLadder<number> = [strategy, focus, concrete, example];
    expect([ladder, outOfOrder]).toHaveLength(2);
  });
});
