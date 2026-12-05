/**
 * Falas do jogo para a interface. Todo texto da tela vem de content/lines/pt-BR.json, para também ser
 * narrado (AGENTS, regra 3). O arquivo é validado pelo schema quando o jogo abre.
 */
import ptBR from '../../content/lines/pt-BR.json';
import { type Line, linesFileSchema, resolveLine } from '../content/index.ts';
import type { LineRef } from '../mechanics/types.ts';

const lines = linesFileSchema.parse(ptBR);

/** A fala pronta. Um id que não existe aparece como "⟨line:...⟩", para ninguém deixar passar. */
export function getLine(ref: LineRef): Line {
  const id = typeof ref === 'string' ? ref : ref.id;
  return resolveLine(lines, ref) ?? { text: `⟨${id}⟩`, speaker: 'narrator' };
}

/** O texto de uma fala, para usar dentro de outros elementos. */
export function LineText({ line }: { readonly line: LineRef }) {
  return getLine(line).text;
}
