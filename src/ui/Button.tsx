/**
 * Botão do jogo: alvo ≥ 64 px, contorno de 3 px, sombra em bloco que "afunda" ao tocar. O rótulo é sempre
 * uma fala (AGENTS, regra 3). Com `icon` e `iconOnly`, a fala vira o nome acessível do botão.
 */
import type { ReactNode } from 'react';
import type { LineRef } from '../mechanics/types.ts';
import styles from './Button.module.css';
import { getLine } from './lines.tsx';

export interface ButtonProps {
  readonly line: LineRef;
  readonly icon?: ReactNode;
  readonly iconOnly?: boolean;
  readonly variant?: 'primary' | 'secondary';
  readonly disabled?: boolean;
  readonly onClick?: () => void;
}

export function Button({
  line,
  icon,
  iconOnly = false,
  variant = 'primary',
  disabled = false,
  onClick,
}: ButtonProps) {
  const { text } = getLine(line);
  const classes = [styles.button, styles[variant], iconOnly ? styles.iconOnly : undefined];
  return (
    <button
      type="button"
      className={classes.filter(Boolean).join(' ')}
      aria-label={iconOnly ? text : undefined}
      disabled={disabled}
      onClick={onClick}
    >
      {icon}
      {iconOnly ? null : text}
    </button>
  );
}
