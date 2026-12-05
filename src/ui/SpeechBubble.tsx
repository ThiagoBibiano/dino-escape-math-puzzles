/**
 * Balão de fala: mostra a fala, pede ao narrador para lê-la quando aparece e tem o 🔊 para repetir
 * (AGENTS, regra 3). A fala do Bob tem ponta apontando para a direita da tela, onde ele fica.
 */
import { useEffect } from 'react';
import type { LineRef } from '../mechanics/types.ts';
import { Button } from './Button.tsx';
import { SpeakerIcon } from './icons.tsx';
import { getLine } from './lines.tsx';
import { useNarrator } from './narrator.ts';
import styles from './SpeechBubble.module.css';

export function SpeechBubble({ line }: { readonly line: LineRef }) {
  const { speak } = useNarrator();
  const { text, speaker } = getLine(line);
  const content = JSON.stringify(line);

  // biome-ignore lint/correctness/useExhaustiveDependencies: lê de novo só quando a fala muda de conteúdo.
  useEffect(() => speak(line), [content, speak]);

  return (
    <div className={styles.bubble} data-speaker={speaker}>
      <Button
        line="line:ui.repeat"
        icon={<SpeakerIcon />}
        iconOnly
        variant="secondary"
        onClick={() => speak(line)}
      />
      <p className={styles.text}>{text}</p>
    </div>
  );
}
