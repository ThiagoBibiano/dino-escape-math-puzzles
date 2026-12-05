/**
 * Cria uma mecânica nova a partir do modelo src/mechanics/_template/ (ARQUITETURA §4).
 * Uso: npm run new:mechanic <id>      (id em kebab-case, igual ao da ficha em docs/ENIGMAS.md)
 *
 * O modelo é uma mecânica que funciona e é testada no CI. A cópia só troca "mechanic-template" pelo id,
 * então já nasce compilando e com testes verdes. O registro encontra a pasta sozinho (ADR-012).
 */
import { cpSync, existsSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { MECHANICS_DIR } from './mechanic-catalog.ts';

const TEMPLATE_DIR = '_template';
const TEMPLATE_ID = 'mechanic-template';
const KEBAB = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;

/** Copia o modelo para src/mechanics/<id>/ e devolve os arquivos criados. */
export function createMechanic(id: string, dir = MECHANICS_DIR): string[] {
  if (!KEBAB.test(id)) {
    throw new Error(`id inválido: "${id}". Use kebab-case, como "place-value-lock".`);
  }
  if (id === TEMPLATE_ID) throw new Error(`"${TEMPLATE_ID}" é o id do modelo.`);
  const target = join(dir, id);
  if (existsSync(target)) throw new Error(`src/mechanics/${id}/ já existe.`);

  cpSync(join(dir, TEMPLATE_DIR), target, { recursive: true });
  renameSync(join(target, `${TEMPLATE_ID}.test.ts`), join(target, `${id}.test.ts`));
  const files = readdirSync(target).sort();
  for (const name of files) {
    const file = join(target, name);
    writeFileSync(file, readFileSync(file, 'utf8').replaceAll(TEMPLATE_ID, id));
  }
  return files.map((name) => `src/mechanics/${id}/${name}`);
}

const NEXT_STEPS = (id: string) => `
Próximos passos (a ficha da mecânica em docs/ENIGMAS.md diz o quê):
  1. generate.ts  params, os 5 níveis (CURRICULO §2) e o gerador
  2. check.ts     check, solve, diagnose, guessChance (≤ 0,05) e expectedTimeMs
  3. hints.ts     escada de dicas (foco → estratégia → concreto → exemplo) e Modo Pensar
  4. logic.ts     habilidades BNCC; View.tsx com os manipuláveis de src/manipulatives/
  5. falas "line:${id}.*" em content/lines/pt-BR.json; casos concretos em ${id}.test.ts
  6. npm run check  (o contrato anti-chute roda sozinho para toda mecânica)`;

if (import.meta.main) {
  const id = process.argv[2] ?? '';
  try {
    const files = createMechanic(id);
    console.log(`✔ Mecânica "${id}" criada:\n${files.map((file) => `  ${file}`).join('\n')}`);
    console.log(NEXT_STEPS(id));
  } catch (error) {
    console.error(`✖ ${error instanceof Error ? error.message : error}`);
    console.error('Uso: npm run new:mechanic <id>');
    process.exitCode = 1;
  }
}
