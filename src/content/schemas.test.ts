import { describe, expect, it } from 'vitest';
import { formatIssue, issuesFromZod } from './issues.ts';
import { linesFileSchema, roomSchema, skillsFileSchema } from './schemas.ts';

function problems(schema: { safeParse: (value: unknown) => { error?: unknown } }, value: unknown) {
  const { error } = schema.safeParse(value);
  if (!error) return [];
  return issuesFromZod('f.json', error as Parameters<typeof issuesFromZod>[1]).map(formatIssue);
}

describe('schemas de conteúdo', () => {
  it('aceita a sala de exemplo da ARQUITETURA §5', () => {
    const room = roomSchema.parse({
      id: 'bones-01',
      world: 'bones',
      title: 'line:bones01.title',
      background: 'img/bones/room01.webp',
      focusSkills: ['EF02MA01', 'EF02MA04'],
      intro: 'line:bones01.intro',
      puzzles: [
        {
          id: 'safe',
          mechanic: 'place-value-lock',
          hotspot: { x: 0.22, y: 0.58 },
          levelRange: [1, 3],
          reward: 'key-green',
        },
        {
          id: 'shelf',
          mechanic: 'bone-order',
          hotspot: { x: 0.7, y: 0.4 },
          levelRange: [1, 2],
          params: { count: 4 },
          reward: 'key-blue',
        },
      ],
      decor: [{ hotspot: { x: 0.9, y: 0.2 }, reaction: 'sfx:bat-squeak' }],
      exitDoor: { mechanic: 'bone-order', paramsFrom: 'rewardValues', requires: ['key-green'] },
      rescue: { dino: 'staurikosaurus', line: 'line:bones01.rescue' },
    });
    expect(room.puzzles[1]?.params).toEqual({ count: 4 });
  });

  it('fala em texto simples vira narradora; chaves só para valores', () => {
    expect(linesFileSchema.parse({ 'a.b': 'Oi', 'a.c': { text: 'Eba', speaker: 'bob' } })).toEqual({
      'a.b': { text: 'Oi', speaker: 'narrator' },
      'a.c': { text: 'Eba', speaker: 'bob' },
    });
    expect(problems(linesFileSchema, { 'hatch.days': 'Choca em {n} dias' })).toEqual([]);
    expect(problems(linesFileSchema, { 'hatch.days': 'Choca em {n dias', 'Bad Key': 'x' })).toEqual(
      [
        'f.json › ["hatch.days"].text: chaves { } só servem para valores, como "{n}"',
        'f.json › ["Bad Key"]: chave inválida: chave de fala inválida: segmentos kebab-case separados por ponto',
      ],
    );
  });

  it('a habilidade precisa começar pelo próprio código BNCC', () => {
    expect(
      problems(skillsFileSchema, [{ id: 'EF02MA06.x', bncc: 'EF02MA05', label: 'L' }]),
    ).toEqual(['f.json › [0].bncc: o id da habilidade precisa começar por este código BNCC']);
  });
});
