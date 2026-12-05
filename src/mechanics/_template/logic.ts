/**
 * `mechanic-template`: tudo menos a View. O Node também carrega este arquivo (`npm run validate:content`),
 * por isso nada daqui importa React e os imports levam a extensão `.ts` (ADR-012).
 */
import { defineMechanicLogic } from '../types.ts';
import { check, diagnose, expectedTimeMs, guessChance, solve } from './check.ts';
import { generate, levels, params } from './generate.ts';
import { guided, hints } from './hints.ts';

export const logic = defineMechanicLogic({
  id: 'mechanic-template',
  skills: ['EF02MA05'],
  params,
  levels,
  generate,
  check,
  solve,
  diagnose,
  guessChance,
  expectedTimeMs,
  hints,
  guided,
});
