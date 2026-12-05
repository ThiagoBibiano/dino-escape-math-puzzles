/**
 * Design system do jogo (ASSETS, PEDAGOGIA §2). Os estilos globais (tokens.css, fonts.css, global.css)
 * são importados uma vez em src/main.tsx.
 */
export { Button, type ButtonProps } from './Button.tsx';
export { RotateDeviceIcon, SpeakerIcon } from './icons.tsx';
export { fitStage, MIN_TARGET_PX, STAGE_HEIGHT, STAGE_WIDTH } from './layout.ts';
export { getLine, LineText } from './lines.tsx';
export { type Narrator, NarratorContext, useNarrator } from './narrator.ts';
export { ROTATE_QUERY, RotateNotice, useNeedsRotation } from './RotateNotice.tsx';
export { SpeechBubble } from './SpeechBubble.tsx';
export { Stage, useStageScale } from './Stage.tsx';
