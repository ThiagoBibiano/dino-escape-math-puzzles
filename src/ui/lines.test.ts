import { describe, expect, it } from 'vitest';
import { getLine } from './lines.tsx';

// Código da interface (sem testes). As mecânicas ficam de fora: as falas delas são escritas depois do
// new:mechanic, e o modelo usa ids de exemplo.
const sources = import.meta.glob<string>(
  ['/src/app/**/*.{ts,tsx}', '/src/ui/**/*.{ts,tsx}', '!/src/**/*.test.{ts,tsx}'],
  { query: '?raw', import: 'default', eager: true },
);

const COMMENT = /\/\*[\s\S]*?\*\/|\/\/.*$/gm;
const LINE_LITERAL = /["'`]line:([a-z0-9.-]+)["'`]/g;

describe('falas da interface', () => {
  it('toda fala citada no código existe em content/lines/pt-BR.json', () => {
    const cited = Object.entries(sources).flatMap(([file, code]) =>
      [...code.replace(COMMENT, '').matchAll(LINE_LITERAL)].map((match) => ({
        file,
        id: `line:${match[1] ?? ''}` as const,
      })),
    );
    expect(cited.length).toBeGreaterThan(0);
    const missing = cited.filter(({ id }) => getLine(id).text.startsWith('⟨'));
    expect(missing).toEqual([]);
  });

  it('preenche valores e marca id que não existe', () => {
    expect(getLine('line:ui.repeat')).toEqual({ text: 'Ouvir de novo', speaker: 'narrator' });
    expect(getLine('line:home.bob-hello').speaker).toBe('bob');
    expect(getLine('line:nao.existe').text).toBe('⟨line:nao.existe⟩');
  });
});
