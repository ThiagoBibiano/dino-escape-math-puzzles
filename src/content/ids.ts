/**
 * Schemas dos ids e das referências usados pelo conteúdo (docs/ARQUITETURA.md §5).
 *
 * O módulo src/content também roda direto no Node (tools/validate-content.ts). Por isso os imports
 * dele levam a extensão `.ts`.
 */
import { z } from 'zod';
import { LEVELS, type LineId, type SkillId } from '../mechanics/types.ts';

const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const BNCC = /^EF0[1-5]MA\d{2}$/;
const SKILL = /^EF0[1-5]MA\d{2}(?:\.[a-z0-9]+(?:-[a-z0-9]+)*)?$/;
/** Chave de fala: segmentos kebab-case separados por ponto, como "bones01.title". */
const LINE_KEY = /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\.[a-z0-9]+(?:-[a-z0-9]+)*)*$/;
const LINE_REF = /^line:[a-z0-9]+(?:-[a-z0-9]+)*(?:\.[a-z0-9]+(?:-[a-z0-9]+)*)*$/;
const SFX_REF = /^sfx:[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ASSET =
  /^(?:img|audio|fonts)\/(?:[a-z0-9][a-z0-9_-]*\/)*[a-z0-9][a-z0-9_.-]*\.(?:webp|png|svg|jpg|ogg|mp3|woff2)$/;

/** Prefixo das falas `num.<n>`, geradas pelo pipeline de voz (ARQUITETURA §8). Não entram no JSON. */
export const RESERVED_LINE_PREFIX = 'num.';

/** Efeito sonoro, como "sfx:bat-squeak". */
export type SfxId = `sfx:${string}`;

export const kebabId = z
  .string()
  .regex(KEBAB, 'use kebab-case: minúsculas, números e hífen (ex.: "bones-01")');

export const bnccCode = z.string().regex(BNCC, 'código BNCC inválido (ex.: "EF02MA06")');

export const skillId = z.custom<SkillId>(
  (value) => typeof value === 'string' && SKILL.test(value),
  {
    error: 'habilidade inválida: use "EF02MA06" ou "EF02MA06.sub-habilidade"',
  },
);

export const lineKey = z
  .string()
  .regex(LINE_KEY, 'chave de fala inválida: segmentos kebab-case separados por ponto');

export const lineId = z.custom<LineId>(
  (value) => typeof value === 'string' && LINE_REF.test(value),
  {
    error: 'use um id de fala, como "line:bones01.title" (texto solto não vale)',
  },
);

export const reaction = z.custom<LineId | SfxId>(
  (value) => typeof value === 'string' && (LINE_REF.test(value) || SFX_REF.test(value)),
  { error: 'use "sfx:<id>" ou "line:<id>"' },
);

/** Caminho relativo a public/assets/, como "img/bones/room01.webp". */
export const assetPath = z
  .string()
  .regex(
    ASSET,
    'asset inválido: caminho relativo a public/assets/, em minúsculas (ex.: "img/x/y.webp")',
  );

export const level = z.literal(LEVELS);

/** Posição normalizada (0 a 1) no palco lógico de 1280×800 (ARQUITETURA §10). */
export const hotspot = z.strictObject({
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
});
