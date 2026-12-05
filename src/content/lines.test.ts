import { describe, expect, it } from 'vitest';
import { lineKey, resolveLine } from './lines.ts';
import { linesFileSchema } from './schemas.ts';

const lines = linesFileSchema.parse({
  'hatch.days': 'O ovo choca em {n} dias.',
  'bob.hi': { text: 'Oi, {name}!', speaker: 'bob' },
});

describe('resolveLine', () => {
  it('troca "{nome}" pelo valor e mantém quem fala', () => {
    expect(resolveLine(lines, { id: 'line:hatch.days', vars: { n: 9 } })).toEqual({
      text: 'O ovo choca em 9 dias.',
      speaker: 'narrator',
    });
    expect(resolveLine(lines, 'line:bob.hi')).toEqual({ text: 'Oi, {name}!', speaker: 'bob' });
  });

  it('id que não existe (nem herdado de Object) dá undefined', () => {
    expect(resolveLine(lines, 'line:nao.existe')).toBeUndefined();
    expect(resolveLine(lines, 'line:constructor')).toBeUndefined();
    expect(lineKey({ id: 'line:a.b', vars: {} })).toBe('a.b');
  });
});
