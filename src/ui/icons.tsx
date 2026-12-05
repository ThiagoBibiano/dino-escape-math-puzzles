/** Ícones em SVG próprio: iguais em todo aparelho (emoji muda de um sistema para outro). */

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 3,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

/** 🔊 Alto-falante: repetir a fala. */
export function SpeakerIcon() {
  return (
    <svg viewBox="0 0 32 32" width="36" height="36" aria-hidden="true">
      <path d="M5 12h5l7-6v20l-7-6H5z" {...stroke} fill="currentColor" />
      <path d="M21 11c2 2.5 2 7.5 0 10M25 7c4.5 5 4.5 13 0 18" {...stroke} />
    </svg>
  );
}

/** Tablet deitado com uma seta girando: pedir para virar o aparelho. */
export function RotateDeviceIcon() {
  return (
    <svg viewBox="0 0 96 96" width="160" height="160" aria-hidden="true">
      <rect x="30" y="12" width="36" height="58" rx="6" {...stroke} strokeWidth={4} />
      <circle cx="48" cy="62" r="3" fill="currentColor" />
      <path d="M18 74c8 10 22 14 34 12" {...stroke} strokeWidth={4} />
      <path d="M46 80l7 6-8 5" {...stroke} strokeWidth={4} />
    </svg>
  );
}
