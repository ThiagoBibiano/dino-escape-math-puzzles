/**
 * Conteúdo como dados (ADR-002): schemas Zod dos arquivos de content/ e a validação cruzada usada por
 * `npm run validate:content`. Os tipos do conteúdo saem dos schemas.
 */
export { type CreditEntry, parseCredits } from './credits.ts';
export { RESERVED_LINE_PREFIX, type SfxId } from './ids.ts';
export {
  type ContentIssue,
  formatIssue,
  issuesFromZod,
  setPortugueseMessages,
} from './issues.ts';
export { lineKey, resolveLine } from './lines.ts';
export {
  MAX_ROOM_HOTSPOTS,
  type MechanicCatalog,
  type MechanicParamsSpec,
  resolveParams,
} from './roomRules.ts';
export {
  type Dino,
  dinosFileSchema,
  type Line,
  type Lines,
  linesFileSchema,
  type Misconception,
  misconceptionsFileSchema,
  type Room,
  type RoomPuzzle,
  roomSchema,
  type Skill,
  skillsFileSchema,
  type World,
  worldSchema,
} from './schemas.ts';
export {
  type ContentBundle,
  type ContentFile,
  type ValidationEnv,
  validateContent,
} from './validate.ts';
