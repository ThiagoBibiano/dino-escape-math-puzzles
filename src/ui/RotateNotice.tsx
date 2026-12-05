/**
 * Tablet na vertical: pede para girar o aparelho (ARQUITETURA §10). Só aparece em telas de toque; num
 * notebook com a janela estreita, o palco só fica menor. O Bob deitado de lado entra quando houver a arte
 * dele (M1-7).
 */
import { useSyncExternalStore } from 'react';
import { RotateDeviceIcon } from './icons.tsx';
import styles from './RotateNotice.module.css';
import { SpeechBubble } from './SpeechBubble.tsx';

export const ROTATE_QUERY = '(orientation: portrait) and (pointer: coarse)';

function subscribe(onChange: () => void) {
  const query = window.matchMedia(ROTATE_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

/** `true` quando um aparelho de toque está na vertical. */
export function useNeedsRotation(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(ROTATE_QUERY).matches,
    () => false,
  );
}

export function RotateNotice() {
  return (
    <div className={styles.notice} data-testid="rotate-notice">
      <div className={styles.icon}>
        <RotateDeviceIcon />
      </div>
      <SpeechBubble line="line:ui.rotate" />
    </div>
  );
}
