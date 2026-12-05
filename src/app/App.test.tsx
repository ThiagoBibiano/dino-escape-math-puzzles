import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { App } from './App.tsx';

// Smoke test do pipeline: o Vitest compila TSX e o React renderiza no Node, sem DOM.
describe('App', () => {
  it('renderiza a tela inicial no palco, com textos vindos das falas', () => {
    const html = renderToStaticMarkup(<App />);
    expect(html).toContain('data-testid="stage"');
    expect(html).toMatch(/<h1[^>]*>Dino Fuga<\/h1>/);
    expect(html).toContain('Começar');
    expect(html).toContain('aria-label="Ouvir de novo"');
    expect(html).not.toContain('⟨line:');
  });
});
