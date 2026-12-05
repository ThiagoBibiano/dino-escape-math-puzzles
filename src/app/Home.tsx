/**
 * Tela inicial provisória (M0-5): mostra o palco, a fonte, o botão e o balão do Bob. O "Começar" ganha
 * destino quando existir a primeira sala (M1-6). O Bob em si chega no M1-7; aqui só o balão dele.
 */
import { Button, LineText, SpeechBubble } from '../ui/index.ts';
import styles from './Home.module.css';

export function Home() {
  return (
    <div className={styles.home}>
      <h1 className={styles.title}>
        <LineText line="line:app.title" />
      </h1>
      <p className={styles.subtitle}>
        <LineText line="line:app.subtitle" />
      </p>
      <div className={styles.start}>
        <Button line="line:home.start" />
      </div>
      <div className={styles.bob}>
        <SpeechBubble line="line:home.bob-hello" />
      </div>
    </div>
  );
}
