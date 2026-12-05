# Registro de decisões (ADRs curtos)

Formato: contexto → decisão → consequência. Para mudar uma decisão, crie uma nova entrada que **substitua** a anterior.
Nunca edite uma decisão antiga.

### ADR-001 — Web (React + TS) em vez de engine de jogo (Godot/Unity/Phaser)
- **Contexto:** os enigmas são interfaces de manipulação (arrastar, girar, montar) e texto. Alvo: tablet. O jogo é
  desenvolvido por IAs.
- **Decisão:** React + TypeScript + SVG/DOM, distribuído como PWA.
- **Consequência:** texto nítido, acessibilidade, testes E2E simples e código que os modelos geram com confiança. Sem
  física nem ação rápida; se algum dia precisar, um minijogo Phaser entra dentro de uma mecânica (ADR futuro).

### ADR-002 — Conteúdo como dados validados (JSON + Zod)
- **Decisão:** salas, mundos, falas, habilidades, erros comuns e dinos ficam em `content/`, validados por `validate:content`.
- **Consequência:** crescer o jogo não mexe no código. Modelos baratos conseguem produzir conteúdo com segurança.

### ADR-003 — Pedagogia centralizada no PuzzleRunner
- **Decisão:** a mecânica só gera, confere e desenha. Tentativas, dicas, anti-chute, recompensa e telemetria ficam no Runner.
- **Consequência:** uma regra pedagógica muda num lugar só. Mecânicas são pequenas e uniformes.

### ADR-004 — Contrato anti-chute verificado por teste
- **Decisão:** `guessChance ≤ 0.05` por instância (teste de propriedade com 500 sementes), no máximo 2 tentativas por
  instância seguidas de regeneração, e domínio contado só com evidência limpa e espaçada.
- **Consequência:** "à prova de chute" vira uma propriedade verificável, e não uma intenção.

### ADR-005 — Sem pressão de tempo, sem punição, sem mecânicas de retenção predatórias
- **Decisão:** sem cronômetro por padrão, sem vidas, sem ofensiva que zera, sem loot box, sem ranking e sem notificações.
- **Consequência:** menos ansiedade (TDAH e ansiedade com matemática). O engajamento vem da história, do cuidado com os
  filhotes e da competência.

### ADR-006 — 100% local, sem coleta de dados
- **Decisão:** save e telemetria ficam só no IndexedDB do aparelho. Backup por export/import.
- **Consequência:** privacidade total da criança. Não há sincronização entre aparelhos (aceitável).

### ADR-007 — Código em inglês, conteúdo e docs em pt-BR
- **Decisão:** identificadores em inglês; glossário no AGENTS.md; todo texto visível vem de `lines/pt-BR.json`.
- **Consequência:** convenção familiar para os modelos e i18n de graça.

### ADR-008 — Elo simplificado em vez de BKT/IRT completo
- **Decisão:** nota no estilo Elo por habilidade + caixas de Leitner.
- **Consequência:** simples de testar e de explicar. Pode evoluir para BKT se os dados mostrarem necessidade.

### ADR-009 — Voz feminina gerada em build (Kokoro `pf_dora`), com pacote da família por cima
- **Contexto:** os responsáveis querem uma voz feminina gerada no MVP. Gravar a própria voz fica para depois. A Web
  Speech API muda de aparelho para aparelho e é fraca no Linux. O Piper não tem uma voz feminina pt-BR oficial.
- **Decisão:** usar o Kokoro-82M com a voz `pf_dora` (Apache-2.0), gerado offline por script, com cache por hash.
  Os números de 0 a 1000 viram clipes pré-gerados. A busca da fala segue a ordem família → gerada → Web Speech.
- **Consequência:** a voz é igual em todos os aparelhos e funciona offline. O desenvolvimento precisa de Python,
  espeak-ng e ffmpeg, só no notebook. A pronúncia é corrigida por um dicionário de grafias. A voz da família entra
  sem mudar código.

### ADR-010 — Android + notebook com palco lógico fixo escalado
- **Contexto:** ela joga num aparelho Android e também quer jogar no notebook.
- **Decisão:** PWA na horizontal, com palco de 1280×800 escalado por inteiro. Pointer Events tratam toque e mouse.
  Teclado completo no notebook. O Playwright testa os projetos `android-tablet` e `notebook`.
- **Consequência:** um único layout para manter. Cada aparelho tem o seu save; o progresso passa de um para o outro
  por exportar e importar, até que se decida por uma sincronização.

### ADR-011 — Ferramentas do M0-1: Node 26, Biome sem Markdown, Firefox E2E no CI
- **Contexto:** o notebook tinha Node 18, que está fora de suporte. O Biome 2.6 também formata Markdown e alinha as
  tabelas com espaços. O Firefox do Playwright exige NSS e libstdc++ mais novas que as do sistema (Lux 1).
- **Decisão:** Node 26 LTS via nvm (`.nvmrc`). O Biome ignora `**/*.md` (o estilo dos documentos fica com o
  `.markdownlint.json`). O smoke no Firefox roda sempre no CI e, localmente, só com `E2E_FIREFOX=1`.
- **Consequência:** diffs de documentação curtos (agentes gastam menos tokens) e `npm run e2e` verde na máquina local.
  Para testar o Firefox localmente, seria preciso uma distro mais nova ou um contêiner.

### ADR-012 — Mecânicas: lógica pura separada da View e registro por pastas
- **Contexto:** o `validate:content` roda no Node e precisa dos `params` de cada mecânica, mas o Node não carrega
  `.tsx`. Um `registry.ts` gerado por script também exigiria uma cópia para o Node e poderia ficar desatualizado.
- **Decisão:** cada mecânica tem `logic.ts` (tudo menos a View, sem React, imports com `.ts`) e `index.ts` (logic +
  View). O jogo encontra as pastas com `import.meta.glob` (`src/mechanics/registry.ts`) e o Node com `readdir` +
  `import()` (`tools/mechanic-catalog.ts`); pastas com `_` ficam de fora. O contrato ganha `solve`, e
  `contract.test.ts` roda o teste anti-chute para toda pasta. O modelo do `new:mechanic` é uma mecânica de verdade
  (`_template/`), testada no CI.
- **Consequência:** criar ou apagar uma mecânica é criar ou apagar a pasta; nada para regenerar. Não dá para uma
  mecânica escapar do teste anti-chute. O registro enxerga as mecânicas com os tipos apagados (`AnyMechanicDef`).
