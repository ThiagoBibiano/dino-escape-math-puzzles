import { describe, expect, it } from 'vitest';
import { fitStage, MIN_TARGET_PX } from './layout.ts';
import tokens from './tokens.css?raw';

const color = (name: string): string => {
  const match = new RegExp(`--color-${name}:\\s*(#[0-9a-f]{6})`).exec(tokens);
  if (!match?.[1]) throw new Error(`token --color-${name} não encontrado`);
  return match[1];
};

/** Luminância relativa e contraste da WCAG 2.x. */
function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((start) => {
    const channel = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return ((light ?? 0) + 0.05) / ((dark ?? 0) + 0.05);
}

describe('design tokens', () => {
  // [texto, fundo]: toda combinação usada para texto precisa de 4,5:1 (ASSETS §2).
  const textPairs = [
    ['ink', 'sand'],
    ['ink', 'paper'],
    ['ink', 'sand-deep'],
    ['ink-soft', 'sand'],
    ['ink-soft', 'paper'],
    ['paper', 'petrol'],
    ['paper', 'moss'],
    ['paper', 'terracotta'],
  ] as const;

  it.each(textPairs)('texto %s sobre %s tem contraste ≥ 4,5:1', (text, background) => {
    expect(contrast(color(text), color(background))).toBeGreaterThanOrEqual(4.5);
  });

  it('o anel de foco se destaca do palco e dos balões (≥ 3:1)', () => {
    expect(contrast(color('petrol'), color('sand'))).toBeGreaterThanOrEqual(3);
    expect(contrast(color('petrol'), color('paper'))).toBeGreaterThanOrEqual(3);
  });

  it('o alvo mínimo do CSS é o mesmo do TypeScript', () => {
    expect(tokens).toContain(`--target-min: ${MIN_TARGET_PX}px`);
  });
});

describe('fitStage', () => {
  it('cabe inteiro na tela, limitado pelo lado mais apertado', () => {
    expect(fitStage(1280, 800)).toBe(1);
    expect(fitStage(1366, 768)).toBeCloseTo(0.96);
    expect(fitStage(2560, 800)).toBe(1);
    // Menor tela suportada: o alvo de 64 px lógicos ainda fica com 48 px reais.
    expect(MIN_TARGET_PX * fitStage(1024, 600)).toBeGreaterThanOrEqual(48);
  });
});
