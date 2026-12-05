/**
 * Palavras proibidas nas falas (AGENTS, regras 4 e 5; PEDAGOGIA §7). A lista pega os deslizes mais
 * comuns de quem escreve conteúdo às pressas. Ela não substitui a revisão de duplo sentido.
 */

interface WordingRule {
  readonly pattern: RegExp;
  readonly reason: string;
}

const DOUBLE_MEANING = 'duplo sentido (PEDAGOGIA §7)';

const EVERYWHERE: readonly WordingRule[] = [
  { pattern: /\bsacos?\b/i, reason: DOUBLE_MEANING },
  {
    pattern: /\b(?:pega|pegar|segura|segurar)\s+(?:os\s+|seus\s+)?ovos\b/i,
    reason: DOUBLE_MEANING,
  },
  {
    pattern: /\bg[êe]nio\b|\binteligente\b/i,
    reason: 'elogie o processo, nunca a inteligência (AGENTS, regra 5)',
  },
  { pattern: /!{2,}/, reason: 'elogio sem exagero: no máximo um "!" (AGENTS, regra 5)' },
  {
    pattern: /\berrad[oa]s?\b|\btente de novo\b|\bchutando\b/i,
    reason: 'o erro nunca é punido: diga qual foi o erro e ofereça uma dica (AGENTS, regra 4)',
  },
];

const IN_TITLES: readonly WordingRule[] = [
  { pattern: /\bovos\b/i, reason: 'título com "ovos": prefira "filhotes" (PEDAGOGIA §7)' },
];

/** Motivos pelos quais o texto precisa ser reescrito. Lista vazia quando está tudo certo. */
export function wordingProblems(text: string, isTitle: boolean): string[] {
  const rules = isTitle ? [...EVERYWHERE, ...IN_TITLES] : EVERYWHERE;
  return rules.flatMap(({ pattern, reason }) => {
    const match = pattern.exec(text);
    return match ? [`"${match[0]}": ${reason}`] : [];
  });
}
