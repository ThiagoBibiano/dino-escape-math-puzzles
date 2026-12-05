/**
 * Valida o conteúdo do jogo (ARQUITETURA §5): primeiro o schema Zod de cada arquivo, depois as
 * referências cruzadas (ids, falas, habilidades, dinos, mecânicas, assets e créditos).
 *
 * Uso: npm run validate:content              (raiz do projeto)
 *      npm run validate:content -- <pasta>   (outra raiz com content/ e public/assets/)
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import type { z } from 'zod';
import {
  type ContentFile,
  type ContentIssue,
  type CreditEntry,
  dinosFileSchema,
  formatIssue,
  issuesFromZod,
  linesFileSchema,
  type MechanicCatalog,
  misconceptionsFileSchema,
  parseCredits,
  type Room,
  roomSchema,
  setPortugueseMessages,
  skillsFileSchema,
  validateContent,
  type World,
  worldSchema,
} from '../src/content/index.ts';
import { loadMechanicCatalog } from './mechanic-catalog.ts';

const CREDITS_FILE = 'public/assets/CREDITOS.md';

export interface ValidationResult {
  readonly issues: readonly ContentIssue[];
  /** `false` quando algum arquivo falhou ao carregar: as referências cruzadas ficam para depois. */
  readonly crossChecked: boolean;
  readonly summary: string;
}

const toPosix = (path: string) => path.split(sep).join('/');

function listFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile())
    .map((entry) => toPosix(relative(dir, join(entry.parentPath, entry.name))))
    .sort();
}

function listDirs(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

/** `mechanics` vem de loadMechanicCatalog(): as mecânicas de src/mechanics/ deste projeto. */
export function validateContentDir(root: string, mechanics: MechanicCatalog): ValidationResult {
  setPortugueseMessages();
  const issues: ContentIssue[] = [];
  const fail = (file: string, message: string) => issues.push({ file, path: '', message });

  const load = <T>(file: string, schema: z.ZodType<T>): ContentFile<T> | undefined => {
    if (!existsSync(join(root, file))) return void fail(file, 'arquivo não encontrado');
    let json: unknown;
    try {
      json = JSON.parse(readFileSync(join(root, file), 'utf8'));
    } catch (error) {
      return void fail(file, `JSON inválido: ${error instanceof Error ? error.message : error}`);
    }
    const result = schema.safeParse(json);
    if (!result.success) return void issues.push(...issuesFromZod(file, result.error));
    return { file, data: result.data };
  };

  const skills = load('content/skills.json', skillsFileSchema);
  const lines = load('content/lines/pt-BR.json', linesFileSchema);
  const misconceptions = load('content/misconceptions.json', misconceptionsFileSchema);
  const dinos = load('content/dinos.json', dinosFileSchema);
  const worlds: (ContentFile<World> | undefined)[] = [];
  const rooms: (ContentFile<Room> | undefined)[] = [];
  for (const world of listDirs(join(root, 'content/worlds'))) {
    const folder = `content/worlds/${world}`;
    worlds.push(load(`${folder}/world.json`, worldSchema));
    for (const name of listFiles(join(root, folder, 'rooms')).filter((f) => f.endsWith('.json'))) {
      rooms.push(load(`${folder}/rooms/${name}`, roomSchema));
    }
  }

  const assets = new Set(listFiles(join(root, 'public/assets')).filter((f) => f !== 'CREDITOS.md'));
  let credits: CreditEntry[] = [];
  if (existsSync(join(root, CREDITS_FILE))) {
    credits = parseCredits(readFileSync(join(root, CREDITS_FILE), 'utf8'));
  } else if (assets.size > 0) {
    fail(CREDITS_FILE, 'arquivo não encontrado (todo asset precisa de crédito)');
  }

  const summary =
    `${worlds.length} mundo(s), ${rooms.length} sala(s), ${skills?.data.length ?? 0} habilidade(s), ` +
    `${Object.keys(lines?.data ?? {}).length} fala(s), ${misconceptions?.data.length ?? 0} erro(s) ` +
    `comum(ns), ${dinos?.data.length ?? 0} dino(s), ${assets.size} asset(s), ` +
    `${mechanics.size} mecânica(s)`;

  const loadedWorlds = worlds.filter((w) => w !== undefined);
  const loadedRooms = rooms.filter((r) => r !== undefined);
  if (issues.length > 0 || !skills || !lines || !misconceptions || !dinos) {
    return { issues, crossChecked: false, summary };
  }
  const bundle = { skills, lines, misconceptions, dinos, worlds: loadedWorlds, rooms: loadedRooms };
  const env = { mechanics, assets, credits: { file: CREDITS_FILE, data: credits } };
  return { issues: validateContent(bundle, env), crossChecked: true, summary };
}

async function main() {
  // As mecânicas são sempre as deste projeto; o argumento só troca a raiz do conteúdo.
  const mechanics = await loadMechanicCatalog();
  const { issues, crossChecked, summary } = validateContentDir(
    resolve(process.argv[2] ?? '.'),
    mechanics,
  );
  if (issues.length === 0) {
    console.log(`✔ Conteúdo válido: ${summary}.`);
  } else {
    for (const issue of issues) console.error(`✖ ${formatIssue(issue)}`);
    console.error(`\n${issues.length} problema(s) no conteúdo.`);
    if (!crossChecked) {
      console.error('As referências cruzadas são conferidas quando todos os arquivos carregarem.');
    }
    process.exitCode = 1;
  }
}

if (import.meta.main) {
  main().catch((error: unknown) => {
    console.error(`✖ ${error instanceof Error ? error.message : error}`);
    process.exitCode = 1;
  });
}
