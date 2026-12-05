import { describe, expect, it } from 'vitest';
import { buildRegistry, mechanics } from './registry.ts';

const folders = (paths: string[]) => paths.map((path) => path.split('/')[1]).sort();

describe('registro de mecânicas', () => {
  it('toda pasta tem index.ts e logic.ts; o modelo fica de fora do registro', () => {
    const withIndex = folders(Object.keys(import.meta.glob('./*/index.ts')));
    const withLogic = folders(Object.keys(import.meta.glob('./*/logic.ts')));
    expect(withIndex).toEqual(withLogic);
    expect(withIndex).toContain('_template');
    expect([...mechanics.keys()].sort()).toEqual(
      withIndex.filter((name) => !name?.startsWith('_')),
    );
  });

  it('recusa id diferente do nome da pasta e pasta sem o export "mechanic"', () => {
    expect(() => buildRegistry({ './bone-order/index.ts': { id: 'bones' } })).toThrow(
      './bone-order/index.ts: o id "bones" precisa ser "bone-order"',
    );
    expect(() => buildRegistry({ './bone-order/index.ts': undefined })).toThrow(
      'exporte a mecânica como "mechanic"',
    );
  });
});
