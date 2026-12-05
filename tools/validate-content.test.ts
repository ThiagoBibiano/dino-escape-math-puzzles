import { cpSync, mkdtempSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { z } from 'zod';
import { formatIssue, type MechanicCatalog } from '../src/content/index.ts';
import { validateContentDir } from './validate-content.ts';

const fixtures = fileURLToPath(new URL('./fixtures/', import.meta.url));
const VALID = join(fixtures, 'content-valid');
const ROOM = 'content/worlds/test-world/rooms/test-01.json';

// A mesma mecânica de exemplo de src/mechanics/types.test.ts, só com o que o validador usa.
const mechanics: MechanicCatalog = new Map([
  [
    'sum-dummy',
    {
      params: z.strictObject({ max: z.int().min(10) }),
      levels: { 1: { max: 10 }, 2: { max: 20 }, 3: { max: 50 }, 4: { max: 100 }, 5: { max: 500 } },
    },
  ],
]);

const copies: string[] = [];

/** Copia o conteúdo válido para uma pasta temporária, para cada teste estragar o que quiser. */
function copyValid(): string {
  const dir = mkdtempSync(join(tmpdir(), 'content-'));
  copies.push(dir);
  cpSync(VALID, dir, { recursive: true });
  return dir;
}

const messages = (root: string) => validateContentDir(root, mechanics).issues.map(formatIssue);

afterEach(() => {
  for (const dir of copies.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe('validate-content', () => {
  it('aceita o conteúdo de exemplo válido', () => {
    const result = validateContentDir(VALID, mechanics);
    expect(result.issues).toEqual([]);
    expect(result.crossChecked).toBe(true);
    expect(result.summary).toContain('1 sala(s), 3 habilidade(s), 9 fala(s)');
  });

  it('JSON inválido de exemplo falha com mensagens claras (arquivo › caminho: motivo)', () => {
    const root = copyValid();
    cpSync(join(fixtures, 'invalid-room.json'), join(root, ROOM));
    const result = validateContentDir(root, mechanics);
    expect(result.crossChecked).toBe(false);
    expect(result.issues.map(formatIssue)).toEqual(
      [
        'title: use um id de fala, como "line:bones01.title" (texto solto não vale)',
        'focusSkills[0]: habilidade inválida: use "EF02MA06" ou "EF02MA06.sub-habilidade"',
        'puzzles[0].hotspot.x: Demasiado grande: esperava que o número fosse <= 1',
        'puzzles[0].levelRange: o primeiro nível precisa ser menor ou igual ao segundo',
        'puzzles[1].levelRange: campo obrigatório ausente',
        'puzzles[1]: Chave inválida: "levelrange"',
        'exitDoor.requires: Demasiado pequeno: esperava que o vetor tivesse >= 1 elementos',
      ].map((line) => `${ROOM} › ${line}`),
    );
  });

  it('aponta erro de sintaxe e arquivo que falta', () => {
    const root = copyValid();
    writeFileSync(join(root, 'content/dinos.json'), '[ { "id": "x", } ]');
    unlinkSync(join(root, 'content/skills.json'));
    const found = messages(root);
    expect(found).toContainEqual('content/skills.json: arquivo não encontrado');
    expect(found.some((m) => m.startsWith('content/dinos.json: JSON inválido:'))).toBe(true);
  });

  it('confere as referências cruzadas depois do schema', () => {
    const root = copyValid();
    unlinkSync(join(root, 'public/assets/img/test/room.svg'));
    writeFileSync(join(root, 'public/assets/img/test/extra.svg'), '<svg/>');
    expect(messages(root)).toEqual([
      `${ROOM} › background: arquivo não existe em public/assets/: "img/test/room.svg"`,
      'public/assets/CREDITOS.md: falta a linha de crédito de "img/test/extra.svg"',
    ]);
  });

  it('mecânica fora do catálogo aparece como não registrada', () => {
    const found = validateContentDir(VALID, new Map()).issues.map(formatIssue);
    expect(found).toContainEqual(
      `${ROOM} › puzzles[0].mechanic: mecânica não registrada: "sum-dummy"`,
    );
  });
});
