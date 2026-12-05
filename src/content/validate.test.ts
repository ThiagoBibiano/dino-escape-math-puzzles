import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { parseCredits } from './credits.ts';
import { formatIssue, setPortugueseMessages } from './issues.ts';
import type { MechanicCatalog } from './roomRules.ts';
import {
  dinosFileSchema,
  linesFileSchema,
  misconceptionsFileSchema,
  roomSchema,
  skillsFileSchema,
  worldSchema,
} from './schemas.ts';
import { validateContent } from './validate.ts';

setPortugueseMessages();

const ROOM = 'content/worlds/bones/rooms/bones-01.json';
const WORLD = 'content/worlds/bones/world.json';

const mechanics: MechanicCatalog = new Map([
  [
    'sum-dummy',
    {
      params: z.strictObject({ max: z.int().min(10) }),
      levels: { 1: { max: 10 }, 2: { max: 20 }, 3: { max: 50 }, 4: { max: 100 }, 5: { max: 500 } },
    },
  ],
]);

/** Conteúdo válido e mínimo; cada teste estraga uma parte. */
function makeBundle() {
  const puzzle = (id: string, x: number, reward: string) => ({
    id,
    mechanic: 'sum-dummy',
    hotspot: { x, y: 0.5 },
    levelRange: [1, 2],
    reward,
  });
  return {
    skills: {
      file: 'content/skills.json',
      data: skillsFileSchema.parse([
        { id: 'EF02MA01', bncc: 'EF02MA01', label: 'Comparar' },
        { id: 'EF02MA04', bncc: 'EF02MA04', label: 'Decompor', requires: ['EF02MA01'] },
      ]),
    },
    lines: {
      file: 'content/lines/pt-BR.json',
      data: linesFileSchema.parse({
        'bones.title': 'Ala dos Ossos',
        'bones01.title': 'O Esqueleto Bagunçado',
        'bones01.intro': 'Abra os cadeados.',
        'bones01.rescue': { text: 'Você me achou!', speaker: 'bob' },
        'dino.name': 'Estauricossauro',
        'dino.fact': 'Ele viveu no Sul.',
        'pv.feedback': 'Olhe as barras.',
        'pv.hint': 'Monte com blocos.',
      }),
    },
    misconceptions: {
      file: 'content/misconceptions.json',
      data: misconceptionsFileSchema.parse([
        {
          id: 'pv-concat',
          skills: ['EF02MA04'],
          feedback: 'line:pv.feedback',
          hint: 'line:pv.hint',
        },
      ]),
    },
    dinos: {
      file: 'content/dinos.json',
      data: dinosFileSchema.parse([
        {
          id: 'staurikosaurus',
          name: 'line:dino.name',
          fact: 'line:dino.fact',
          source: 'Colbert 1970',
        },
      ]),
    },
    worlds: [
      {
        file: WORLD,
        data: worldSchema.parse({
          id: 'bones',
          order: 1,
          title: 'line:bones.title',
          gear: 'bronze',
          rooms: ['bones-01'],
        }),
      },
    ],
    rooms: [
      {
        file: ROOM,
        data: roomSchema.parse({
          id: 'bones-01',
          world: 'bones',
          title: 'line:bones01.title',
          background: 'img/bones/room01.webp',
          focusSkills: ['EF02MA04'],
          intro: 'line:bones01.intro',
          puzzles: [puzzle('safe', 0.2, 'key-green'), puzzle('shelf', 0.6, 'key-blue')],
          exitDoor: { mechanic: 'sum-dummy', requires: ['key-green', 'key-blue'] },
          rescue: { dino: 'staurikosaurus', line: 'line:bones01.rescue' },
        }),
      },
    ],
  };
}

type Bundle = ReturnType<typeof makeBundle>;

function check(mutate: (bundle: Bundle) => void = () => {}, credits = '| `img/**` | x | CC0 |') {
  const bundle = makeBundle();
  mutate(bundle);
  const env = {
    mechanics,
    assets: new Set(['img/bones/room01.webp']),
    credits: { file: 'public/assets/CREDITOS.md', data: parseCredits(credits) },
  };
  return validateContent(bundle, env).map(formatIssue);
}

const room = (bundle: Bundle) => bundle.rooms[0]?.data ?? expect.fail('sem sala');

describe('validateContent', () => {
  it('aceita o conteúdo mínimo válido', () => {
    expect(check()).toEqual([]);
  });

  it('acusa ids repetidos e pré-requisitos inexistentes ou em ciclo', () => {
    const found = check(({ skills }) => {
      skills.data.push({ id: 'EF02MA01', bncc: 'EF02MA01', label: 'De novo', requires: [] });
      skills.data[0]?.requires.push('EF02MA04', 'EF02MA99');
    });
    expect(found).toEqual([
      'content/skills.json › [2].id: id repetido: "EF02MA01" (já usado em content/skills.json › [0].id)',
      'content/skills.json › [0].requires[1]: habilidade não existe: "EF02MA99"',
      'content/skills.json › [0].requires: pré-requisitos em ciclo: EF02MA01 → EF02MA04 → EF02MA01',
    ]);
  });

  it('acusa falas, habilidades e dinos que não existem', () => {
    const found = check((bundle) => {
      room(bundle).intro = 'line:bones01.sumiu';
      room(bundle).focusSkills.push('EF02MA09');
      room(bundle).rescue.dino = 'rex';
    });
    expect(found).toEqual([
      `${ROOM} › intro: fala não existe em content/lines/pt-BR.json: "line:bones01.sumiu"`,
      `${ROOM} › focusSkills[1]: habilidade não existe em content/skills.json: "EF02MA09"`,
      `${ROOM} › rescue.dino: dino não existe em content/dinos.json: "rex"`,
    ]);
  });

  it('confere pastas, nomes de arquivo e a lista de salas do mundo', () => {
    const found = check((bundle) => {
      const world = bundle.worlds[0]?.data ?? expect.fail('sem mundo');
      world.rooms = ['bones-02'];
      room(bundle).world = 'river';
    });
    expect(found).toEqual([
      `${WORLD} › rooms[0]: sala não existe neste mundo: "bones-02"`,
      `${ROOM} › world: precisa ser igual à pasta do mundo: "bones"`,
    ]);
  });

  it('confere os params de cada nível e as chaves da porta final', () => {
    const found = check((bundle) => {
      const [safe] = room(bundle).puzzles;
      if (safe) safe.params = { max: 5, extra: true };
      room(bundle).exitDoor.requires.push('key-red');
    });
    expect(found).toEqual([
      `${ROOM} › puzzles[0].params.max: níveis 1, 2: Demasiado pequeno: esperava que o número fosse >= 10`,
      `${ROOM} › puzzles[0].params: níveis 1, 2: Chave inválida: "extra"`,
      `${ROOM} › exitDoor.requires[2]: nenhum enigma da sala dá a recompensa "key-red"`,
    ]);
  });

  it('exige 64 px entre alvos e no máximo 4 alvos por sala', () => {
    const found = check((bundle) => {
      const target = { hotspot: { x: 0.62, y: 0.5 }, reaction: 'sfx:drip' as const };
      room(bundle).decor.push(target, { ...target, hotspot: { x: 0.9, y: 0.1 } });
      room(bundle).decor.push({ ...target, hotspot: { x: 0.9, y: 0.9 } });
    });
    expect(found).toEqual([
      `${ROOM}: 5 alvos de toque (enigmas + decoração); o máximo é 4`,
      `${ROOM} › decor[0].hotspot: a 26 px de puzzles[1].hotspot; o mínimo é 64 px`,
    ]);
  });

  it('barra palavras proibidas e a chave reservada num.*', () => {
    const found = check(({ lines }) => {
      lines.data['bones01.title'] = { text: 'Os Ovos Perdidos', speaker: 'narrator' };
      lines.data['pv.hint'] = { text: 'Você é um gênio!!', speaker: 'bob' };
      lines.data['num.7'] = { text: 'sete', speaker: 'narrator' };
    });
    expect(found).toEqual([
      'content/lines/pt-BR.json › ["bones01.title"]: "Ovos": título com "ovos": prefira "filhotes" (PEDAGOGIA §7)',
      'content/lines/pt-BR.json › ["pv.hint"]: "gênio": elogie o processo, nunca a inteligência (AGENTS, regra 5)',
      'content/lines/pt-BR.json › ["pv.hint"]: "!!": elogio sem exagero: no máximo um "!" (AGENTS, regra 5)',
      'content/lines/pt-BR.json › ["num.7"]: "num.*" é reservado para os números gerados pela voz',
    ]);
  });

  it('exige asset existente, crédito para todo arquivo e licença aceita', () => {
    const found = check((bundle) => {
      room(bundle).background = 'img/bones/room02.webp';
    }, '| arquivo | autor | licença |\n|---|---|---|\n| img/x.png | y | CC-BY-NC 4.0 |');
    expect(found).toEqual([
      `${ROOM} › background: arquivo não existe em public/assets/: "img/bones/room02.webp"`,
      'public/assets/CREDITOS.md: falta a linha de crédito de "img/bones/room01.webp"',
      'public/assets/CREDITOS.md › linha 3: licença não comercial não é aceita: "CC-BY-NC 4.0"',
    ]);
  });
});
