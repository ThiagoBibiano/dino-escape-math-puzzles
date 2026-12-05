import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { loadMechanicCatalog, MECHANICS_DIR, mechanicFolders } from './mechanic-catalog.ts';
import { createMechanic } from './new-mechanic.ts';

const fixtures = fileURLToPath(new URL('./fixtures/mechanics/', import.meta.url));
const temps: string[] = [];

/** Pasta temporária com uma cópia do modelo de verdade. */
function mechanicsDirWithTemplate(): string {
  const dir = mkdtempSync(join(tmpdir(), 'mechanics-'));
  temps.push(dir);
  cpSync(join(MECHANICS_DIR, '_template'), join(dir, '_template'), { recursive: true });
  return dir;
}

afterEach(() => {
  for (const dir of temps.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe('new-mechanic', () => {
  it('copia o modelo trocando o id em nomes e conteúdo', () => {
    const dir = mechanicsDirWithTemplate();
    const files = createMechanic('egg-groups', dir);
    expect(files).toEqual(
      [
        'View.tsx',
        'check.ts',
        'egg-groups.test.ts',
        'generate.ts',
        'hints.ts',
        'index.ts',
        'logic.ts',
      ]
        .sort()
        .map((name) => `src/mechanics/egg-groups/${name}`),
    );
    for (const file of files) {
      const text = readFileSync(join(dir, file.replace('src/mechanics/', '')), 'utf8');
      expect(text, file).not.toContain('mechanic-template');
    }
    const logic = readFileSync(join(dir, 'egg-groups/logic.ts'), 'utf8');
    expect(logic).toContain("id: 'egg-groups'");
    expect(existsSync(join(dir, '_template/mechanic-template.test.ts'))).toBe(true);
  });

  it('recusa id fora do kebab-case, o id do modelo e pasta que já existe', () => {
    const dir = mechanicsDirWithTemplate();
    expect(() => createMechanic('EggGroups', dir)).toThrow('id inválido: "EggGroups"');
    expect(() => createMechanic('_hidden', dir)).toThrow('id inválido');
    expect(() => createMechanic('', dir)).toThrow('id inválido');
    expect(() => createMechanic('mechanic-template', dir)).toThrow('é o id do modelo');
    createMechanic('egg-groups', dir);
    expect(() => createMechanic('egg-groups', dir)).toThrow('src/mechanics/egg-groups/ já existe');
  });
});

describe('mechanic-catalog', () => {
  it('carrega cada logic.ts pelo id e ignora pastas com "_"', async () => {
    const dir = join(fixtures, 'good');
    expect(mechanicFolders(dir)).toEqual(['demo-mech']);
    const catalog = await loadMechanicCatalog(dir);
    expect([...catalog.keys()]).toEqual(['demo-mech']);
    expect(catalog.get('demo-mech')?.params.safeParse({ max: 10 }).success).toBe(true);
  });

  it('acusa id diferente do nome da pasta', async () => {
    await expect(loadMechanicCatalog(join(fixtures, 'wrong-id'))).rejects.toThrow(
      'src/mechanics/other/logic.ts: o id "not-other" precisa ser "other"',
    );
  });
});
