/**
 * Schemas Zod dos arquivos de content/ (ADR-002). Os tipos do conteúdo saem daqui: uma fonte só.
 * Todo texto exibido é um id de fala; o texto mora em content/lines/<idioma>.json.
 */
import { z } from 'zod';
import {
  assetPath,
  bnccCode,
  hotspot,
  kebabId,
  level,
  lineId,
  lineKey,
  reaction,
  skillId,
} from './ids.ts';

/** content/skills.json: grafo BNCC com pré-requisitos (CURRICULO). */
export const skillSchema = z
  .strictObject({
    id: skillId,
    bncc: bnccCode,
    label: z.string().trim().min(1),
    requires: z.array(skillId).default([]),
  })
  .refine((skill) => skill.id === skill.bncc || skill.id.startsWith(`${skill.bncc}.`), {
    path: ['bncc'],
    error: 'o id da habilidade precisa começar por este código BNCC',
  });
export const skillsFileSchema = z.array(skillSchema);

const PLACEHOLDER = /\{[a-z][a-zA-Z0-9]*\}/g;
const lineText = z
  .string()
  .trim()
  .min(1, 'fala vazia')
  .refine((text) => !/[{}]/.test(text.replace(PLACEHOLDER, '')), {
    error: 'chaves { } só servem para valores, como "{n}"',
  });

/**
 * content/lines/<idioma>.json: `"chave": "texto"` (narradora) ou `"chave": { "text", "speaker" }`.
 * O conteúdo se refere a uma fala como "line:<chave>".
 */
export const lineSchema = z.preprocess(
  (value) => (typeof value === 'string' ? { text: value } : value),
  z.strictObject({
    text: lineText,
    speaker: z.enum(['narrator', 'bob']).default('narrator'),
  }),
);
export const linesFileSchema = z.record(lineKey, lineSchema);

/** content/misconceptions.json: biblioteca de erros comuns (CURRICULO §3). */
export const misconceptionSchema = z.strictObject({
  id: kebabId,
  skills: z.array(skillId).min(1),
  feedback: lineId,
  hint: lineId,
});
export const misconceptionsFileSchema = z.array(misconceptionSchema);

/** content/dinos.json: filhotes e cards de fóssil (GDD §3). */
export const dinoSchema = z.strictObject({
  id: kebabId,
  name: lineId,
  fact: lineId,
  /** Fonte científica que confirma o fato do card (artigo, DOI ou URL). */
  source: z.string().trim().min(1),
  image: assetPath.optional(),
});
export const dinosFileSchema = z.array(dinoSchema);

/** content/worlds/<world-id>/world.json. `rooms` dá a ordem das salas. */
export const worldSchema = z.strictObject({
  id: kebabId,
  order: z.int().min(1),
  title: lineId,
  gear: kebabId,
  rooms: z.array(kebabId).min(1),
});

const paramsOverride = z.record(z.string(), z.unknown());

const puzzleSchema = z.strictObject({
  id: kebabId,
  mechanic: kebabId,
  hotspot,
  /** Limite do que o motor adaptativo pode escolher nesta sala. */
  levelRange: z.tuple([level, level]).refine(([from, to]) => from <= to, {
    error: 'o primeiro nível precisa ser menor ou igual ao segundo',
  }),
  /** Sobrescreve campos dos params do nível escolhido. */
  params: paramsOverride.optional(),
  reward: kebabId,
});

/** content/worlds/<world-id>/rooms/<room-id>.json (ARQUITETURA §5). */
export const roomSchema = z.strictObject({
  id: kebabId,
  world: kebabId,
  title: lineId,
  background: assetPath,
  focusSkills: z.array(skillId).min(1),
  intro: lineId,
  puzzles: z.array(puzzleSchema).min(1),
  decor: z.array(z.strictObject({ hotspot, reaction })).default([]),
  exitDoor: z.strictObject({
    mechanic: kebabId,
    paramsFrom: z.literal('rewardValues').optional(),
    params: paramsOverride.optional(),
    requires: z.array(kebabId).min(1),
  }),
  rescue: z.strictObject({ dino: kebabId, line: lineId }),
});

export type Skill = z.infer<typeof skillSchema>;
export type Line = z.infer<typeof lineSchema>;
export type Lines = z.infer<typeof linesFileSchema>;
export type Misconception = z.infer<typeof misconceptionSchema>;
export type Dino = z.infer<typeof dinoSchema>;
export type World = z.infer<typeof worldSchema>;
export type Room = z.infer<typeof roomSchema>;
export type RoomPuzzle = Room['puzzles'][number];
