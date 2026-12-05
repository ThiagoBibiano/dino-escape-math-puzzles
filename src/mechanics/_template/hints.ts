/**
 * Escada de dicas e Modo Pensar de `mechanic-template` (PEDAGOGIA §5). Nenhum degrau entrega a resposta.
 * Cada `line:` precisa existir em content/lines/pt-BR.json.
 */
import type { Rng } from '../../engine/rng.ts';
import type { GuidedStep, HintLadder } from '../types.ts';
import { solve } from './check.ts';
import { generate, type Instance } from './generate.ts';

export function hints(instance: Instance, rng: Rng): HintLadder<Instance> {
  return [
    // Os alvos são os ids que a View marca com data-hint-target.
    { kind: 'focus', line: 'line:mechanic-template.hint.focus', targets: ['a', 'b'] },
    { kind: 'strategy', line: 'line:mechanic-template.hint.strategy' },
    { kind: 'concrete', line: 'line:mechanic-template.hint.concrete' },
    {
      kind: 'example',
      line: 'line:mechanic-template.hint.example',
      example: workedExample(instance, rng),
    },
  ];
}

/** Exemplo resolvido: uma instância parecida, nunca a mesma. */
function workedExample(instance: Instance, rng: Rng): Instance {
  let example = generate(rng, { max: instance.max });
  while (example.a === instance.a && example.b === instance.b) {
    example = generate(rng, { max: instance.max });
  }
  return example;
}

/** Modo Pensar: perguntas pequenas, sempre com resposta numérica (sim/não seria chute de 50%). */
export function guided(instance: Instance): readonly GuidedStep[] {
  return [
    { line: 'line:mechanic-template.guided.first', answer: instance.a },
    {
      line: { id: 'line:mechanic-template.guided.total', vars: { b: instance.b } },
      answer: solve(instance),
    },
  ];
}
