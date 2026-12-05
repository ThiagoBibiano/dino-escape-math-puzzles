/**
 * Gerador de números pseudoaleatórios com semente (algoritmo mulberry32).
 *
 * Toda aleatoriedade dos enigmas passa por aqui. Com a mesma semente, `generate` recria exatamente a
 * mesma instância: é isso que permite retomar um enigma depois de recarregar a página e reproduzir
 * qualquer tentativa registrada na telemetria (mecânica + nível + semente).
 *
 * Não é criptograficamente seguro, e não precisa ser.
 */
export interface Rng {
  /** Número decimal uniforme em [0, 1). */
  next(): number;
  /** Inteiro uniforme entre `min` e `max`, ambos incluídos. O intervalo cabe em 32 bits. */
  int(min: number, max: number): number;
  /** `true` com probabilidade `p`, sendo 0 ≤ p ≤ 1. */
  chance(p: number): boolean;
  /** Um item qualquer de uma lista não vazia. */
  pick<T>(items: readonly T[]): T;
  /** Cópia embaralhada da lista (Fisher–Yates). A lista original não muda. */
  shuffle<T>(items: readonly T[]): T[];
}

const UINT32_RANGE = 2 ** 32;

/** Cria um gerador determinístico. Qualquer inteiro serve como semente (é reduzido a 32 bits). */
export function createRng(seed: number): Rng {
  if (!Number.isInteger(seed)) {
    throw new RangeError(`Seed must be an integer, got ${seed}`);
  }
  let state = seed | 0;

  const next = (): number => {
    state = (state + 0x6d2b79f5) | 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / UINT32_RANGE;
  };

  const int = (min: number, max: number): number => {
    const span = max - min + 1;
    if (
      !Number.isSafeInteger(min) ||
      !Number.isSafeInteger(max) ||
      span < 1 ||
      span > UINT32_RANGE
    ) {
      throw new RangeError(`Invalid integer range [${min}, ${max}]`);
    }
    return min + Math.floor(next() * span);
  };

  return {
    next,
    int,
    chance(p) {
      if (!(p >= 0 && p <= 1)) {
        throw new RangeError(`Probability must be within [0, 1], got ${p}`);
      }
      return next() < p;
    },
    pick(items) {
      if (items.length === 0) {
        throw new RangeError('Cannot pick from an empty list');
      }
      // O índice está sempre dentro da lista, então o item existe.
      return items[int(0, items.length - 1)] as (typeof items)[number];
    },
    shuffle(items) {
      const result = [...items];
      for (let i = result.length - 1; i > 0; i--) {
        const j = int(0, i);
        const current = result[i] as (typeof result)[number];
        result[i] = result[j] as (typeof result)[number];
        result[j] = current;
      }
      return result;
    },
  };
}

/** Semente nova e imprevisível (inteiro de 32 bits sem sinal). Guarde-a na telemetria para reproduzir. */
export function randomSeed(): number {
  const [seed = 0] = crypto.getRandomValues(new Uint32Array(1));
  return seed;
}
