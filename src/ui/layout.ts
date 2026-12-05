/**
 * Medidas fixas da interface (ARQUITETURA §10). TypeScript puro: o Node também carrega este arquivo
 * (validate:content confere os alvos das salas).
 */

/** Palco lógico: tudo é desenhado em 1280×800 (16:10) e escalado para caber na tela. */
export const STAGE_WIDTH = 1280;
export const STAGE_HEIGHT = 800;

/** Alvo de toque mínimo, em px lógicos (AGENTS, regra 6). Igual a --target-min em tokens.css. */
export const MIN_TARGET_PX = 64;

/** Escala que faz o palco caber inteiro numa tela de `width` × `height`. */
export function fitStage(width: number, height: number): number {
  return Math.min(width / STAGE_WIDTH, height / STAGE_HEIGHT);
}
