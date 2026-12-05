/** Grafo de pré-requisitos de content/skills.json: toda referência existe e não há ciclos. */
import type { SkillId } from '../mechanics/types.ts';
import type { Report } from './issues.ts';
import type { Skill } from './schemas.ts';

export function checkSkillGraph(
  { file, data }: { readonly file: string; readonly data: readonly Skill[] },
  report: Report,
) {
  // Com id repetido (já acusado à parte), vale a primeira entrada.
  const requires = new Map<SkillId, readonly SkillId[]>();
  const position = new Map<SkillId, number>();
  data.forEach((skill, index) => {
    if (requires.has(skill.id)) return;
    requires.set(skill.id, skill.requires);
    position.set(skill.id, index);
  });

  data.forEach((skill, index) => {
    skill.requires.forEach((id, j) => {
      if (!requires.has(id))
        report(file, `[${index}].requires[${j}]`, `habilidade não existe: "${id}"`);
    });
  });

  // Busca em profundidade: voltar a um nó "visiting" fecha um ciclo.
  const state = new Map<SkillId, 'visiting' | 'done'>();
  const visit = (id: SkillId, trail: readonly SkillId[]) => {
    const current = state.get(id);
    if (current === 'done') return;
    if (current === 'visiting') {
      const cycle = [...trail.slice(trail.indexOf(id)), id];
      report(
        file,
        `[${position.get(id)}].requires`,
        `pré-requisitos em ciclo: ${cycle.join(' → ')}`,
      );
      return;
    }
    state.set(id, 'visiting');
    for (const next of requires.get(id) ?? []) visit(next, [...trail, id]);
    state.set(id, 'done');
  };
  for (const skill of data) visit(skill.id, []);
}
