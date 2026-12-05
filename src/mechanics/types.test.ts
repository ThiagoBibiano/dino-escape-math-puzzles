// Testes de tipo do contrato. O contrato de cada mecânica (500 sementes) fica em contract.test.ts, e o
// exemplo funcionando é o modelo em _template/.
import { describe, expect, it } from 'vitest';
import type {
  ConcreteHint,
  ExampleHint,
  FocusHint,
  HintLadder,
  SkillId,
  StrategyHint,
} from './types.ts';

describe('tipos do contrato de mecânica', () => {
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
