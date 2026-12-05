import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { App } from './App.tsx';

// Smoke test do pipeline: o Vitest compila TSX e o React renderiza no Node, sem DOM.
describe('App', () => {
  it('renderiza o título do jogo', () => {
    const html = renderToStaticMarkup(<App />);
    expect(html).toContain('<h1>Dino Fuga</h1>');
  });
});
