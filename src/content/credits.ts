/**
 * Leitura de public/assets/CREDITOS.md (docs/ASSETS.md). A primeira coluna é o arquivo, relativo a
 * public/assets/. Uma linha terminada em "/**" cobre a pasta inteira, como "audio/vo/**".
 */

export interface CreditEntry {
  readonly file: string;
  readonly license: string;
  /** Número da linha no CREDITOS.md, para a mensagem de erro. */
  readonly line: number;
}

const SEPARATOR_CELL = /^:?-+:?$/;

export function parseCredits(markdown: string): CreditEntry[] {
  return markdown.split('\n').flatMap((text, index) => {
    if (!text.trimStart().startsWith('|')) return [];
    const cells = text
      .split('|')
      .slice(1, -1)
      .map((cell) => cell.trim().replaceAll('`', ''));
    const [file = '', , license = ''] = cells;
    if (file === '' || file === 'arquivo' || SEPARATOR_CELL.test(file)) return [];
    return [{ file, license, line: index + 1 }];
  });
}

export function isCredited(entries: readonly CreditEntry[], asset: string): boolean {
  return entries.some(({ file }) =>
    file.endsWith('/**') ? asset.startsWith(file.slice(0, -2)) : file === asset,
  );
}

/** Licenças aceitas: CC0, CC-BY e OFL de preferência; nada não comercial (ASSETS.md). */
export function licenseProblem({ license }: CreditEntry): string | undefined {
  if (license === '') return 'falta a licença';
  if (/\bNC\b|non-?commercial|não comercial/i.test(license)) {
    return `licença não comercial não é aceita: "${license}"`;
  }
  return undefined;
}
