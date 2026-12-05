/**
 * Tela de `mechanic-template`. Provisória: quando existirem os manipuláveis (src/manipulatives/, M1-1),
 * monte a tela com eles. Regras: alvo ≥ 64 px, toque + mouse + teclado, nada depende de hover.
 */
import { type FormEvent, useState } from 'react';
import type { MechanicViewProps } from '../types.ts';
import type { Answer } from './check.ts';
import type { Instance } from './generate.ts';

const target = { minWidth: 64, minHeight: 64, fontSize: 32 };

export function View({
  instance,
  activeHint,
  disabled,
  onAnswer,
  onAction,
}: MechanicViewProps<Instance, Answer>) {
  const [typed, setTyped] = useState('');
  const focused = activeHint?.kind === 'focus' ? activeHint.targets : [];
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (typed !== '') onAnswer(Number(typed));
  };
  return (
    <form onSubmit={submit} style={{ fontSize: 48 }}>
      <output data-hint-target="a" data-focused={focused.includes('a')}>
        {instance.a}
      </output>
      {' + '}
      <output data-hint-target="b" data-focused={focused.includes('b')}>
        {instance.b}
      </output>
      {' = '}
      <input
        aria-label="resposta"
        inputMode="numeric"
        maxLength={String(2 * instance.max).length}
        value={typed}
        disabled={disabled}
        style={target}
        onChange={(event) => {
          setTyped(event.target.value.replace(/\D/g, ''));
          onAction();
        }}
      />
      <button type="submit" aria-label="conferir" disabled={disabled} style={target}>
        ✓
      </button>
    </form>
  );
}
