/**
 * Regras de uma sala que não cabem no schema: mecânica registrada, params válidos em cada nível,
 * chaves da porta final e espaço entre os alvos de toque.
 */
import type { z } from 'zod';
import { LEVELS, type Level } from '../mechanics/types.ts';
import { formatPath, type Report } from './issues.ts';
import type { Room } from './schemas.ts';

/** O que o validador precisa saber de uma mecânica (um recorte de MechanicLogic). */
export interface MechanicParamsSpec {
  readonly params: z.ZodType;
  readonly levels: Readonly<Record<Level, unknown>>;
}

/** Mecânicas registradas: id → params e níveis. */
export type MechanicCatalog = ReadonlyMap<string, MechanicParamsSpec>;

/** Palco lógico (ARQUITETURA §10) e alvo mínimo de toque (AGENTS, regra 6). */
const STAGE_WIDTH = 1280;
const STAGE_HEIGHT = 800;
const MIN_TARGET_PX = 64;

/**
 * No máximo 7 elementos interativos por tela (PEDAGOGIA §2). A RoomScene já tem 3 fixos (🔊, pausa e
 * porta final), então sobram 4 para enigmas + decoração. Se surgir outro controle fixo, ajuste aqui.
 */
export const MAX_ROOM_HOTSPOTS = 7 - 3;

/**
 * Params finais de um enigma: os do nível, sobrescritos campo a campo pelos `params` do room.json.
 * O resultado ainda passa pelo schema `params` da mecânica.
 */
export function resolveParams(
  levelParams: unknown,
  overrides: Readonly<Record<string, unknown>> = {},
): unknown {
  if (Object.keys(overrides).length === 0) return levelParams;
  const base = typeof levelParams === 'object' && levelParams !== null ? levelParams : {};
  return { ...base, ...overrides };
}

export function checkRoom(file: string, room: Room, mechanics: MechanicCatalog, report: Report) {
  checkPuzzles(file, room, mechanics, report);
  checkExitDoor(file, room, mechanics, report);
  checkHotspots(file, room, report);
}

const unregistered = (id: string) => `mecânica não registrada: "${id}"`;

function checkPuzzles(file: string, room: Room, mechanics: MechanicCatalog, report: Report) {
  const ids = new Set<string>();
  const rewards = new Set<string>();
  room.puzzles.forEach((puzzle, index) => {
    if (ids.has(puzzle.id)) report(file, `puzzles[${index}].id`, `id repetido: "${puzzle.id}"`);
    if (rewards.has(puzzle.reward)) {
      report(file, `puzzles[${index}].reward`, `recompensa repetida: "${puzzle.reward}"`);
    }
    ids.add(puzzle.id);
    rewards.add(puzzle.reward);

    const spec = mechanics.get(puzzle.mechanic);
    if (!spec) {
      report(file, `puzzles[${index}].mechanic`, unregistered(puzzle.mechanic));
      return;
    }
    // Um problema que se repete em vários níveis vira uma linha só: "níveis 1, 2: ...".
    const failures = new Map<string, { path: string; message: string; levels: Level[] }>();
    const [from, to] = puzzle.levelRange;
    for (const level of LEVELS.filter((candidate) => candidate >= from && candidate <= to)) {
      const result = spec.params.safeParse(resolveParams(spec.levels[level], puzzle.params));
      for (const issue of result.error?.issues ?? []) {
        const path = formatPath(['puzzles', index, 'params', ...issue.path]);
        const key = `${path}\n${issue.message}`;
        const failure = failures.get(key) ?? { path, message: issue.message, levels: [] };
        failure.levels.push(level);
        failures.set(key, failure);
      }
    }
    for (const { path, message, levels } of failures.values()) {
      const label = levels.length === 1 ? 'nível' : 'níveis';
      report(file, path, `${label} ${levels.join(', ')}: ${message}`);
    }
  });
}

function checkExitDoor(file: string, room: Room, mechanics: MechanicCatalog, report: Report) {
  const door = room.exitDoor;
  if (!mechanics.has(door.mechanic)) report(file, 'exitDoor.mechanic', unregistered(door.mechanic));
  const rewards = new Set(room.puzzles.map((puzzle) => puzzle.reward));
  door.requires.forEach((key, index) => {
    if (!rewards.has(key)) {
      report(file, `exitDoor.requires[${index}]`, `nenhum enigma da sala dá a recompensa "${key}"`);
    }
  });
}

function checkHotspots(file: string, room: Room, report: Report) {
  const targets = [
    ...room.puzzles.map(({ hotspot }, index) => ({
      ...hotspot,
      path: `puzzles[${index}].hotspot`,
    })),
    ...room.decor.map(({ hotspot }, index) => ({ ...hotspot, path: `decor[${index}].hotspot` })),
  ];
  if (targets.length > MAX_ROOM_HOTSPOTS) {
    report(
      file,
      '',
      `${targets.length} alvos de toque (enigmas + decoração); o máximo é ${MAX_ROOM_HOTSPOTS}`,
    );
  }
  targets.forEach((target, index) => {
    for (const other of targets.slice(0, index)) {
      const px = Math.hypot(
        (target.x - other.x) * STAGE_WIDTH,
        (target.y - other.y) * STAGE_HEIGHT,
      );
      if (px < MIN_TARGET_PX) {
        report(
          file,
          target.path,
          `a ${Math.round(px)} px de ${other.path}; o mínimo é ${MIN_TARGET_PX} px`,
        );
      }
    }
  });
}
