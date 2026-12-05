/**
 * Contrato de uma mecânica de enigma (docs/ARQUITETURA.md §4).
 *
 * A mecânica só gera, confere e desenha. Tentativas, dicas na tela, anti-chute, recompensa e
 * telemetria ficam no PuzzleRunner (ADR-003).
 */
import type { FC } from 'react';
import type { z } from 'zod';
import type { Rng } from '../engine/rng.ts';

/** Anos escolares aceitos nos códigos BNCC (anos iniciais), o que deixa espaço para crescer além do 2º ano. */
type BnccYear = '01' | '02' | '03' | '04' | '05';

/** Código BNCC de matemática, com sub-habilidade opcional: "EF02MA06" ou "EF02MA06.add-regroup". */
export type SkillId = `EF${BnccYear}MA${string}`;

/** Id de um erro comum em content/misconceptions.json, por exemplo "add-no-regroup". */
export type MisconceptionId = string;

/** Id de uma fala em content/lines/pt-BR.json, por exemplo "line:hint.place-value.focus". */
export type LineId = `line:${string}`;

/** Fala, opcionalmente com valores: { id: "line:hatch.days", vars: { n: 9 } } → "O ovo choca em 9 dias". */
export type LineRef =
  | LineId
  | { readonly id: LineId; readonly vars: Readonly<Record<string, number>> };

/** Nível de dificuldade (CURRICULO §2). No N1 o manipulável está sempre aberto; no N5 ele vira dica. */
export type Level = 1 | 2 | 3 | 4 | 5;
export const LEVELS = [1, 2, 3, 4, 5] as const satisfies readonly Level[];

/** Limite do contrato anti-chute (PEDAGOGIA §4.1): chance de acertar com uma resposta aleatória válida. */
export const GUESS_CHANCE_LIMIT = 0.05;

/** Degrau 1: destaca o dado-chave e renarra. `targets` são ids de elementos definidos pela View. */
export interface FocusHint {
  readonly kind: 'focus';
  readonly line: LineRef;
  readonly targets: readonly string[];
}

/** Degrau 2: sugere uma estratégia. */
export interface StrategyHint {
  readonly kind: 'strategy';
  readonly line: LineRef;
}

/** Degrau 3: abre o manipulável já montado com os números do enigma. */
export interface ConcreteHint {
  readonly kind: 'concrete';
  readonly line: LineRef;
}

/** Degrau 4: exemplo resolvido com outros números (uma instância parecida, nunca a mesma). */
export interface ExampleHint<I> {
  readonly kind: 'example';
  readonly line: LineRef;
  readonly example: I;
}

export type Hint<I> = FocusHint | StrategyHint | ConcreteHint | ExampleHint<I>;

/**
 * Degraus 1 a 4, obrigatoriamente nesta ordem (PEDAGOGIA §5). O degrau 5 é o Modo Pensar (`guided`).
 * Nenhum degrau entrega a resposta.
 */
export type HintLadder<I> = readonly [FocusHint, StrategyHint, ConcreteHint, ExampleHint<I>];

/**
 * Um passo do Modo Pensar: uma pergunta pequena com resposta numérica construída (numpad ou rodas).
 * Passos de sim/não não existem de propósito: seriam um chute de 50% (PEDAGOGIA §4.2).
 */
export interface GuidedStep {
  readonly line: LineRef;
  readonly answer: number;
}

/** O que o PuzzleRunner entrega para a View de uma mecânica. */
export interface MechanicViewProps<I, A> {
  readonly instance: I;
  /** Dica ativa: a View aplica o destaque, abre o manipulável montado ou mostra o exemplo. */
  readonly activeHint: Hint<I> | null;
  /** `true` enquanto o Runner mostra o feedback e bloqueia a interação. */
  readonly disabled: boolean;
  /** Envia a resposta para conferência. */
  readonly onAnswer: (answer: A) => void;
  /** Avisa cada interação (arrastar, girar...). Alimenta o detector de chute e a liberação de dicas. */
  readonly onAction: () => void;
}

/**
 * Tudo o que uma mecânica faz sem desenhar: P = parâmetros, I = instância gerada, A = resposta da jogadora.
 * Todas as funções são puras: sem DOM e sem `Math.random` (use o `rng` recebido). Fica em `logic.ts`, que
 * o Node também carrega (`npm run validate:content`), por isso não importa React (ADR-012).
 */
export interface MechanicLogic<P, I, A> {
  /** kebab-case, igual ao nome da pasta em src/mechanics/. */
  readonly id: string;
  readonly skills: readonly SkillId[];
  /** Valida os parâmetros finais (nível + ajustes do room.json). */
  readonly params: z.ZodType<P>;
  /** Trajetória de dificuldade (CURRICULO §2). Os `params` do room.json sobrescrevem campos do nível. */
  readonly levels: Readonly<Record<Level, P>>;
  readonly generate: (rng: Rng, params: P) => I;
  readonly check: (instance: I, answer: A) => boolean;
  /**
   * Uma resposta certa. Alimenta o teste de contrato (src/mechanics/contract.test.ts) e os ganchos de E2E.
   * Nunca aparece para a jogadora.
   */
  readonly solve: (instance: I) => A;
  /** Identifica o erro comum por trás de uma resposta errada, se houver. */
  readonly diagnose?: (instance: I, answer: A) => MisconceptionId | undefined;
  /** Contrato anti-chute: precisa ser ≤ GUESS_CHANCE_LIMIT para toda instância. */
  readonly guessChance: (instance: I) => number;
  /** Tempo esperado de resolução. É a base do detector de chute (PEDAGOGIA §4.3). */
  readonly expectedTimeMs: (instance: I) => number;
  /** Escada de dicas. O `rng` gera os números do exemplo resolvido. */
  readonly hints: (instance: I, rng: Rng) => HintLadder<I>;
  /** Passos do Modo Pensar para esta instância. */
  readonly guided: (instance: I) => readonly GuidedStep[];
}

/** Definição completa de uma mecânica: a lógica + a View. É o que `index.ts` exporta. */
export interface MechanicDef<P, I, A> extends MechanicLogic<P, I, A> {
  readonly View: FC<MechanicViewProps<I, A>>;
}

/**
 * Mecânica com os tipos apagados, como o registro e o PuzzleRunner a enxergam: a instância e a resposta
 * só passam de uma função da mesma mecânica para outra.
 */
export type AnyMechanicLogic = MechanicLogic<unknown, unknown, unknown>;
export type AnyMechanicDef = MechanicDef<unknown, unknown, unknown>;

/** Função identidade que ajuda o TypeScript a inferir P, I e A ao declarar a lógica (logic.ts). */
export function defineMechanicLogic<P, I, A>(
  logic: MechanicLogic<P, I, A>,
): MechanicLogic<P, I, A> {
  return logic;
}

/** Função identidade que junta a lógica e a View (index.ts). */
export function defineMechanic<P, I, A>(def: MechanicDef<P, I, A>): MechanicDef<P, I, A> {
  return def;
}
