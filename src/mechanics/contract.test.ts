import { describe, it } from 'vitest';
import { expectMechanicContract } from './contract.ts';
import type { AnyMechanicLogic } from './types.ts';

// Toda pasta de src/mechanics/ com logic.ts, inclusive o modelo (_template). Não dá para esquecer uma.
const logics = import.meta.glob<AnyMechanicLogic>('./*/logic.ts', { eager: true, import: 'logic' });

describe('contrato anti-chute de toda mecânica (500 sementes)', () => {
  it.each(Object.entries(logics))('%s', (_path, logic) => {
    expectMechanicContract(logic);
  });
});
