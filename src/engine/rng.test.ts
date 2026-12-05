import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { createRng, randomSeed } from './rng.ts';

const take = (seed: number, count: number): number[] => {
  const rng = createRng(seed);
  return Array.from({ length: count }, () => rng.next());
};

describe('createRng', () => {
  it('reproduz a sequência de referência do mulberry32', () => {
    // Se este teste falhar, saves e telemetria antigos deixam de recriar as mesmas instâncias.
    expect(take(42, 3)).toEqual([0.6011037519201636, 0.44829055899754167, 0.8524657934904099]);
  });

  it('é determinística: mesma semente, mesma sequência', () => {
    fc.assert(
      fc.property(fc.integer(), (seed) => {
        expect(take(seed, 20)).toEqual(take(seed, 20));
      }),
    );
  });

  it('gera sequências diferentes para sementes diferentes', () => {
    fc.assert(
      fc.property(fc.integer(), fc.integer(), (a, b) => {
        fc.pre(a !== b);
        expect(take(a, 5)).not.toEqual(take(b, 5));
      }),
    );
  });

  it('next() fica sempre em [0, 1)', () => {
    fc.assert(
      fc.property(fc.integer(), (seed) => {
        for (const value of take(seed, 100)) {
          expect(value).toBeGreaterThanOrEqual(0);
          expect(value).toBeLessThan(1);
        }
      }),
    );
  });

  it('int() respeita os limites, incluindo as pontas', () => {
    fc.assert(
      fc.property(
        fc.integer(),
        fc.integer({ min: -1000, max: 1000 }),
        fc.integer({ min: 0, max: 100 }),
        (seed, min, extra) => {
          const rng = createRng(seed);
          const max = min + extra;
          for (let i = 0; i < 50; i++) {
            const value = rng.int(min, max);
            expect(Number.isInteger(value)).toBe(true);
            expect(value).toBeGreaterThanOrEqual(min);
            expect(value).toBeLessThanOrEqual(max);
          }
        },
      ),
    );
  });

  it('int() distribui os valores de forma equilibrada', () => {
    const rng = createRng(2026);
    const counts = new Map<number, number>();
    for (let i = 0; i < 60_000; i++) {
      const face = rng.int(1, 6);
      counts.set(face, (counts.get(face) ?? 0) + 1);
    }
    expect([...counts.keys()].sort()).toEqual([1, 2, 3, 4, 5, 6]);
    for (const count of counts.values()) {
      expect(count).toBeGreaterThan(9_500);
      expect(count).toBeLessThan(10_500);
    }
  });

  it('int() recusa intervalos inválidos', () => {
    const rng = createRng(1);
    expect(() => rng.int(5, 1)).toThrow(RangeError);
    expect(() => rng.int(0.5, 3)).toThrow(RangeError);
    expect(() => rng.int(0, 2 ** 40)).toThrow(RangeError);
  });

  it('chance(0) nunca acontece e chance(1) sempre acontece', () => {
    const rng = createRng(7);
    for (let i = 0; i < 1_000; i++) {
      expect(rng.chance(0)).toBe(false);
      expect(rng.chance(1)).toBe(true);
    }
    expect(() => rng.chance(1.5)).toThrow(RangeError);
    expect(() => rng.chance(Number.NaN)).toThrow(RangeError);
  });

  it('pick() devolve um item da lista e recusa lista vazia', () => {
    fc.assert(
      fc.property(fc.integer(), fc.array(fc.string(), { minLength: 1 }), (seed, items) => {
        expect(items).toContain(createRng(seed).pick(items));
      }),
    );
    expect(() => createRng(1).pick([])).toThrow(RangeError);
  });

  it('shuffle() devolve uma permutação sem alterar a lista original', () => {
    fc.assert(
      fc.property(fc.integer(), fc.array(fc.integer()), (seed, items) => {
        const original = [...items];
        const shuffled = createRng(seed).shuffle(items);
        expect(items).toEqual(original);
        expect([...shuffled].sort((x, y) => x - y)).toEqual([...items].sort((x, y) => x - y));
        expect(createRng(seed).shuffle(items)).toEqual(shuffled);
      }),
    );
  });

  it('recusa semente que não é inteira', () => {
    expect(() => createRng(1.5)).toThrow(RangeError);
  });
});

describe('randomSeed', () => {
  it('gera inteiros de 32 bits sem sinal', () => {
    for (let i = 0; i < 100; i++) {
      const seed = randomSeed();
      expect(Number.isInteger(seed)).toBe(true);
      expect(seed).toBeGreaterThanOrEqual(0);
      expect(seed).toBeLessThan(2 ** 32);
    }
  });
});
