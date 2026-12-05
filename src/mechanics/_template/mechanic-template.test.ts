/**
 * Casos concretos de `mechanic-template`. O contrato anti-chute (500 sementes) já roda para toda mecânica
 * em src/mechanics/contract.test.ts; aqui ficam os exemplos que mostram o que esta mecânica faz.
 */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { createRng } from '../../engine/rng.ts';
import { mechanic } from './index.ts';
import { logic } from './logic.ts';

describe('mechanic-template', () => {
  it('confere a resposta e reconhece quem conta o ponto de partida', () => {
    const instance = { a: 8, b: 3, max: 10 };
    expect(logic.check(instance, 11)).toBe(true);
    expect(logic.check(instance, 10)).toBe(false);
    expect(logic.diagnose?.(instance, 10)).toBe('count-on-off-by-one');
    expect(logic.diagnose?.(instance, 15)).toBeUndefined();
  });

  it('no nível 1 a chance de chute é 1/21', () => {
    const instance = logic.generate(createRng(1), logic.levels[1]);
    expect(logic.guessChance(instance)).toBeCloseTo(1 / 21);
  });

  it('a View mostra os números marcados para a dica de foco', () => {
    const instance = { a: 8, b: 3, max: 10 };
    const props = { instance, activeHint: null, disabled: false, onAnswer() {}, onAction() {} };
    const html = renderToStaticMarkup(createElement(mechanic.View, props));
    expect(html).toContain('data-hint-target="a"');
    expect(html).toContain('>8<');
  });
});
