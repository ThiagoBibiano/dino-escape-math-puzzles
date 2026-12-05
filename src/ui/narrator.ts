/**
 * Quem lê as falas em voz alta. Os componentes pedem `speak(fala)` e não sabem de onde vem o áudio.
 * O áudio de verdade chega no M0-6 (engine/audio), que fornece um NarratorContext; até lá ninguém fala.
 */
import { createContext, useContext } from 'react';
import type { LineRef } from '../mechanics/types.ts';

export interface Narrator {
  readonly speak: (line: LineRef) => void;
}

const silent: Narrator = { speak: () => undefined };

export const NarratorContext = createContext<Narrator>(silent);

export function useNarrator(): Narrator {
  return useContext(NarratorContext);
}
