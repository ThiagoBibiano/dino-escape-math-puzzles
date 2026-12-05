/** Texto de uma fala a partir do id (ARQUITETURA §8). Os valores entram no lugar de "{nome}". */
import type { LineRef } from '../mechanics/types.ts';
import type { Line, Lines } from './schemas.ts';

const PLACEHOLDER = /\{([a-z][a-zA-Z0-9]*)\}/g;

/** "line:home.start" → "home.start", a chave em content/lines/<idioma>.json. */
export function lineKey(ref: LineRef): string {
  return (typeof ref === 'string' ? ref : ref.id).slice('line:'.length);
}

/** A fala com os valores preenchidos, ou `undefined` se o id não existir. */
export function resolveLine(lines: Lines, ref: LineRef): Line | undefined {
  const key = lineKey(ref);
  const line = Object.hasOwn(lines, key) ? lines[key] : undefined;
  if (line === undefined) return undefined;
  const vars = typeof ref === 'string' ? {} : ref.vars;
  const text = line.text.replace(PLACEHOLDER, (placeholder, name: string) =>
    Object.hasOwn(vars, name) ? String(vars[name]) : placeholder,
  );
  return { ...line, text };
}
