/**
 * Palco lógico de 1280×800 escalado por inteiro para caber na tela (ARQUITETURA §10, ADR-010). O layout é
 * o mesmo em todo aparelho; o que sobra da tela vira moldura. `useStageScale` serve para converter
 * coordenadas do ponteiro (arrastar) em px lógicos.
 */
import { createContext, type ReactNode, useContext, useSyncExternalStore } from 'react';
import { fitStage, STAGE_HEIGHT, STAGE_WIDTH } from './layout.ts';
import styles from './Stage.module.css';

const StageScaleContext = createContext(1);

export function useStageScale(): number {
  return useContext(StageScaleContext);
}

function subscribe(onChange: () => void) {
  window.addEventListener('resize', onChange);
  return () => window.removeEventListener('resize', onChange);
}

const currentScale = () => fitStage(window.innerWidth, window.innerHeight);

export function Stage({ children }: { readonly children: ReactNode }) {
  const scale = useSyncExternalStore(subscribe, currentScale, () => 1);
  return (
    <div className={styles.viewport}>
      <div
        className={styles.frame}
        data-testid="stage-frame"
        style={{ width: STAGE_WIDTH * scale, height: STAGE_HEIGHT * scale }}
      >
        <div
          className={styles.stage}
          data-testid="stage"
          style={{ width: STAGE_WIDTH, height: STAGE_HEIGHT, transform: `scale(${scale})` }}
        >
          <StageScaleContext value={scale}>{children}</StageScaleContext>
        </div>
      </div>
    </div>
  );
}
