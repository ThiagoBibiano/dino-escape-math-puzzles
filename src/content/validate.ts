/**
 * Validação cruzada do conteúdo (ARQUITETURA §5). Roda depois que cada arquivo passou no schema.
 * É uma função pura: quem lê o disco é tools/validate-content.ts.
 */
import { type CreditEntry, isCredited, licenseProblem } from './credits.ts';
import { RESERVED_LINE_PREFIX } from './ids.ts';
import { type ContentIssue, formatPath, type Report } from './issues.ts';
import { checkRoom, type MechanicCatalog } from './roomRules.ts';
import type { Dino, Lines, Misconception, Room, Skill, World } from './schemas.ts';
import { checkSkillGraph } from './skillGraph.ts';
import { wordingProblems } from './wording.ts';

/** Conteúdo de um arquivo, com o caminho dele a partir da raiz do projeto. */
export interface ContentFile<T> {
  readonly file: string;
  readonly data: T;
}

export interface ContentBundle {
  readonly skills: ContentFile<readonly Skill[]>;
  readonly lines: ContentFile<Lines>;
  readonly misconceptions: ContentFile<readonly Misconception[]>;
  readonly dinos: ContentFile<readonly Dino[]>;
  /** content/worlds/<world-id>/world.json */
  readonly worlds: readonly ContentFile<World>[];
  /** content/worlds/<world-id>/rooms/<room-id>.json */
  readonly rooms: readonly ContentFile<Room>[];
}

export interface ValidationEnv {
  readonly mechanics: MechanicCatalog;
  /** Arquivos de public/assets/, relativos a essa pasta, sem o próprio CREDITOS.md. */
  readonly assets: ReadonlySet<string>;
  readonly credits: ContentFile<readonly CreditEntry[]>;
}

export function validateContent(bundle: ContentBundle, env: ValidationEnv): ContentIssue[] {
  const issues: ContentIssue[] = [];
  const report: Report = (file, path, message) => {
    issues.push({ file, path, message });
  };
  checkUniqueIds(bundle, report);
  checkSkillGraph(bundle.skills, report);
  checkReferences(bundle, report);
  checkWorldLayout(bundle, report);
  for (const { file, data } of bundle.rooms) checkRoom(file, data, env.mechanics, report);
  checkLines(bundle, report);
  checkAssets(bundle, env, report);
  return issues;
}

interface Keyed {
  readonly key: string;
  readonly file: string;
  readonly path: string;
}

function reportDuplicates(items: readonly Keyed[], what: string, report: Report) {
  const seen = new Map<string, string>();
  for (const { key, file, path } of items) {
    const first = seen.get(key);
    if (first === undefined) seen.set(key, path === '' ? file : `${file} › ${path}`);
    else report(file, path, `${what} repetido: "${key}" (já usado em ${first})`);
  }
}

function idsOf({ file, data }: ContentFile<readonly { readonly id: string }[]>): Keyed[] {
  return data.map(({ id }, index) => ({ key: id, file, path: `[${index}].id` }));
}

function checkUniqueIds(bundle: ContentBundle, report: Report) {
  reportDuplicates(idsOf(bundle.skills), 'id', report);
  reportDuplicates(idsOf(bundle.misconceptions), 'id', report);
  reportDuplicates(idsOf(bundle.dinos), 'id', report);
  reportDuplicates(
    bundle.worlds.map(({ file, data }) => ({ key: data.id, file, path: 'id' })),
    'id',
    report,
  );
  const orders = bundle.worlds.map(({ file, data }) => ({
    key: String(data.order),
    file,
    path: 'order',
  }));
  reportDuplicates(orders, 'order', report);
  reportDuplicates(
    bundle.rooms.map(({ file, data }) => ({ key: data.id, file, path: 'id' })),
    'id',
    report,
  );
}

/** Chama `visit` para cada texto "line:..." em qualquer profundidade do JSON. */
function walkLineRefs(
  value: unknown,
  path: PropertyKey[],
  visit: (ref: string, path: string) => void,
) {
  if (typeof value === 'string') {
    if (value.startsWith('line:')) visit(value, formatPath(path));
  } else if (Array.isArray(value)) {
    for (const [index, item] of value.entries()) walkLineRefs(item, [...path, index], visit);
  } else if (typeof value === 'object' && value !== null) {
    for (const [key, item] of Object.entries(value)) walkLineRefs(item, [...path, key], visit);
  }
}

function checkReferences(bundle: ContentBundle, report: Report) {
  const { lines } = bundle;
  const files: readonly ContentFile<unknown>[] = [
    bundle.misconceptions,
    bundle.dinos,
    ...bundle.worlds,
    ...bundle.rooms,
  ];
  for (const { file, data } of files) {
    walkLineRefs(data, [], (ref, path) => {
      if (!Object.hasOwn(lines.data, ref.slice('line:'.length))) {
        report(file, path, `fala não existe em ${lines.file}: "${ref}"`);
      }
    });
  }

  const skills = new Set<string>(bundle.skills.data.map(({ id }) => id));
  const skillRefs = [
    ...bundle.misconceptions.data.flatMap((item, index) =>
      item.skills.map((id, j) => ({
        file: bundle.misconceptions.file,
        path: `[${index}].skills[${j}]`,
        id,
      })),
    ),
    ...bundle.rooms.flatMap(({ file, data }) =>
      data.focusSkills.map((id, index) => ({ file, path: `focusSkills[${index}]`, id })),
    ),
  ];
  for (const { file, path, id } of skillRefs) {
    if (!skills.has(id)) {
      report(file, path, `habilidade não existe em ${bundle.skills.file}: "${id}"`);
    }
  }

  const dinos = new Set(bundle.dinos.data.map(({ id }) => id));
  for (const { file, data } of bundle.rooms) {
    if (!dinos.has(data.rescue.dino)) {
      report(file, 'rescue.dino', `dino não existe em ${bundle.dinos.file}: "${data.rescue.dino}"`);
    }
  }
}

/** world.id = nome da pasta; room.id = nome do arquivo; cada sala aparece na lista do mundo. */
function checkWorldLayout(bundle: ContentBundle, report: Report) {
  const worlds = new Map(bundle.worlds.map((world) => [world.data.id, world]));
  for (const { file, data } of bundle.worlds) {
    const folder = file.split('/').at(-2);
    if (folder !== data.id) report(file, 'id', `precisa ser igual ao nome da pasta: "${folder}"`);
    data.rooms.forEach((roomId, index) => {
      const found = bundle.rooms.some(
        (room) => room.data.id === roomId && room.data.world === data.id,
      );
      if (!found) report(file, `rooms[${index}]`, `sala não existe neste mundo: "${roomId}"`);
    });
  }
  for (const { file, data } of bundle.rooms) {
    const parts = file.split('/');
    const name = parts.at(-1)?.replace(/\.json$/, '');
    if (name !== data.id) report(file, 'id', `precisa ser igual ao nome do arquivo: "${name}"`);
    if (parts.at(-3) !== data.world) {
      report(file, 'world', `precisa ser igual à pasta do mundo: "${parts.at(-3)}"`);
    }
    const world = worlds.get(data.world);
    if (world && !world.data.rooms.includes(data.id)) {
      report(world.file, 'rooms', `falta a sala "${data.id}" (${file})`);
    }
  }
}

function checkLines(bundle: ContentBundle, report: Report) {
  const titles = new Set(
    [...bundle.worlds, ...bundle.rooms].map(({ data }) => data.title.slice('line:'.length)),
  );
  for (const [key, line] of Object.entries(bundle.lines.data)) {
    const path = formatPath([key]);
    if (key.startsWith(RESERVED_LINE_PREFIX)) {
      report(bundle.lines.file, path, '"num.*" é reservado para os números gerados pela voz');
    }
    for (const problem of wordingProblems(line.text, titles.has(key))) {
      report(bundle.lines.file, path, problem);
    }
  }
}

function checkAssets(bundle: ContentBundle, env: ValidationEnv, report: Report) {
  const refs = [
    ...bundle.rooms.map(({ file, data }) => ({ file, path: 'background', asset: data.background })),
    ...bundle.dinos.data.flatMap(({ image }, index) =>
      image ? [{ file: bundle.dinos.file, path: `[${index}].image`, asset: image }] : [],
    ),
  ];
  for (const { file, path, asset } of refs) {
    if (!env.assets.has(asset))
      report(file, path, `arquivo não existe em public/assets/: "${asset}"`);
  }
  const { file, data: entries } = env.credits;
  for (const asset of [...env.assets].sort()) {
    if (!isCredited(entries, asset)) report(file, '', `falta a linha de crédito de "${asset}"`);
  }
  for (const entry of entries) {
    const problem = licenseProblem(entry);
    if (problem) report(file, `linha ${entry.line}`, problem);
  }
}
