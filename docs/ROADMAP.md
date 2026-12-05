# Roadmap

Princípio: **fatia vertical primeiro, playtest com a criança, depois ampliar.** Nenhum mundo novo entra antes de o
anterior passar por playtest. Cada tarefa é pequena (1 sessão de agente), tem critério de aceite e segue a Definição de
Pronto do [AGENTS.md](../AGENTS.md).

## Status

- 2026-12-04 — Ideação concluída (este conjunto de docs). Próximo: M0-1.
- 2026-12-04 — Decidido: Android + notebook com palco escalado (ADR-010); voz feminina gerada com Kokoro `pf_dora` no MVP (ADR-009).
- 2026-12-04 — Revisão pedagógica com fontes (PEDAGOGIA §9): bônus por persistência removido, pausa ativa de 2–3 min, alvo de acerto 80–85%, mecânicas `number-line-estimate` e `pose-for-bob` adicionadas ao catálogo.
- 2026-12-04 — **M0-1 concluído** (branch `m0-1-fundacao`): Vite 8 + React 19 + TS 7 strict + Biome + Vitest + Playwright (tablet, notebook, Firefox no CI) + workflow de CI. Tudo verde localmente; o CI só roda depois que o repositório estiver no GitHub. Próximo: M0-2.
- 2026-12-04 — Companheiro renomeado para **Bob** (nome fixo, para a narração poder falá-lo).
- 2026-12-04 — **M0-2 concluído** (branch `m0-2-rng-tipos`): `src/engine/rng.ts` (mulberry32, idêntico à referência em 70 mil valores) + contrato `src/mechanics/types.ts` (a ordem da escada de dicas e os códigos BNCC são checados pelo tipo) + mecânica de exemplo testada com 500 sementes. 17 testes verdes. Próximo: M0-3.
- 2026-12-05 — **M0-3 concluído** (branch `m0-3-schemas-conteudo`): schemas Zod em `src/content/` + `npm run validate:content` (no `check` e no CI), com exemplo inválido testado; `content/` inicial (23 habilidades BNCC, sem pré-requisitos ainda) e `CREDITOS.md`. O catálogo de mecânicas do validador está vazio até o M0-4 ligar o registro (atenção: o Node não carrega `.tsx`). Próximo: M0-4.
- 2026-12-05 — **M0-4 concluído** (branch `m0-4-new-mechanic`): `npm run new:mechanic <id>` copia o modelo `src/mechanics/_template/` (mecânica real, testada no CI); registro por pastas + `logic.ts` sem View para o Node (ADR-012); `contract.test.ts` roda o anti-chute (500 sementes) em toda mecânica. `dummy` gerada com testes verdes, reprovada ao forçar chute de 1/11, e apagada. Próximo: M0-5.
- 2026-12-05 — **M0-5 concluído** (branch `m0-5-ui-base`): `src/ui/` com tokens (contraste ≥ 4,5:1 testado), Andika local (OFL, subconjunto latin), `Button`, `SpeechBubble` (narra ao aparecer + 🔊), palco 1280×800 escalado com moldura e aviso para girar só em tela de toque; tela inicial provisória. Screenshots conferidos no `android-tablet` e no `notebook`. As 6 falas novas ficam sem áudio até o M0-7; o `NarratorContext` ainda é mudo até o M0-6. Próximo: M0-6.

## M0 — Fundação técnica

| # | Tarefa | Aceite |
|---|---|---|
| M0-1 | Vite + React + TS strict + Biome + Vitest + Playwright + CI (GitHub Actions) | `npm test`, `lint`, `typecheck` e `e2e` (smoke) verdes no CI |
| M0-2 | `engine/rng.ts` (mulberry32) + tipos `MechanicDef`, `SkillId`, `Hint`, `GuidedStep` | Testes de determinismo do RNG |
| M0-3 | Schemas Zod de conteúdo (room, world, skills, lines, misconceptions, dinos) + `tools/validate-content.ts` | JSON inválido de exemplo falha com mensagem clara |
| M0-4 | `tools/new-mechanic.ts` + template com teste de propriedade anti-chute | Gerar uma mecânica `dummy` com testes verdes, depois apagar |
| M0-5 | Design tokens (`ui/tokens.css`), fonte Andika local, `Button`, `SpeechBubble`, palco escalado 1280×800 + aviso para girar o aparelho (ARQUITETURA §10) | Screenshots aprovados nos projetos `android-tablet` e `notebook` |
| M0-6 | `engine/audio` (Howler + `voiceLine`: família → gerada → Web Speech) | Fala de teste toca no Chrome do Android e no notebook (Chrome e Firefox) |
| M0-7 | Pipeline de voz: `numberToWordsPtBR` (com teste de 0 a 1000), `voice:manifest`, `tools/voice/render.py` (Kokoro `pf_dora`) | Gera as falas de teste e `num.0`–`num.1000`; rodar de novo não gera nada (cache por hash) |

## M1 — Fatia vertical: "A Sala do Esqueleto Bagunçado" ⭐

O objetivo é ter **um ciclo completo** jogável no tablet: abertura → 3 enigmas → porta → resgate → Ninho mínimo → fim.

| # | Tarefa | Aceite |
|---|---|---|
| M1-1 | Manipuláveis `blocks`, `lockWheels`, `numpad`, `dragSlots`, `numberLine` + hook `useDrag` com encaixe | Funcionam com toque, mouse e teclado; alvo ≥ 64 px; screenshots |
| M1-2 | `PuzzleRunner`: 2 tentativas → Modo Pensar → regenerar; escada de dicas; detector de chute; evento de telemetria | Testes de unidade da máquina de estados cobrindo todos os caminhos |
| M1-3 | Mecânica `place-value-lock` (níveis 1–5, diagnose `pv-*`) | Teste de propriedade verde |
| M1-4 | Mecânica `bone-order` | Teste de propriedade verde (4 itens no mínimo) |
| M1-5 | Mecânica `stepping-stones` | Teste de propriedade verde |
| M1-6 | `RoomScene` (hotspots, inventário, progresso de cadeados, porta final via `paramsFrom`) + `bones-01.json` | E2E joga a sala inteira usando os ganchos de teste |
| M1-7 | Bob (balão + 4 expressões), comemoração ≤ 3 s, ovo chocando, Ninho mínimo com 1 filhote | Screenshot + revisão do guia de falas |
| M1-8 | Save v1 (progresso + telemetria) + retomar de onde parou | Recarregar a página no meio de um enigma e retomar |
| M1-9 | Arte e efeitos sonoros provisórios (Kenney + SVG), voz gerada para todas as falas da sala, pronúncia revisada de ouvido, créditos em dia | `validate:content` verde; nenhuma fala cai para a Web Speech |
| **P1** | **Playtest com a criança** (3 sessões, [PLAYTEST.md](PLAYTEST.md)) | Notas registradas → backlog de ajustes priorizado |

## M2 — Motor adaptativo e Área dos Responsáveis

Notas por habilidade, Leitner, Expedição do dia (aquecimento → mapa com escolha → sala → pausa → ninho → fim), Teste da
Guardiã (diagnóstico inicial), limites de sessão, Área dos Responsáveis (progresso BNCC, erros comuns, configurações,
Foco da semana, export/import). Simulações de jogadoras "fraca", "média" e "forte" nos testes.

## M3 — Mundos 1 e 2 completos

As 5 salas + Sala do Guardião de cada um, com as mecânicas restantes desses mundos e `bob-mistake`. Adição e
subtração são o maior peso do 2º ano. **Playtest P2.**

## M4 — Mundos 3 e 4 (padrões, multiplicação) · M5 — Mundos 5 a 8

Um mundo por vez, sempre com playtest. A ordem pode mudar para acompanhar o que a escola está ensinando.

## M6 — Polimento

Pacote de voz gravado pela família (substitui as falas geradas aos poucos), PWA offline, modo calmo,
Modo Família, festa final do Relógio, auditoria de acessibilidade, revisão dos fatos científicos dos cards.

## Roteamento de modelos (custo × qualidade)

| Tipo de tarefa | Modelo sugerido | Motivo |
|---|---|---|
| Núcleo (`runner`, `adaptive`, `save`/migrações), revisão de arquitetura, ADRs | **Opus** | Erros aqui se espalham por todo o jogo |
| Mecânica nova a partir do template, manipuláveis, telas | **Sonnet** | Padrão claro e tipado; bom custo |
| Salas JSON, falas, fatos dos cards (com revisão), créditos, pequenos ajustes de estilo | **Haiku** | Conteúdo validado por schema e script, não por leitura humana |
| Revisão de PR (`/code-review`) antes do merge de mecânicas e do núcleo | Sonnet (mecânicas) / Opus (núcleo) | O teste anti-chute pega o resto |

## Práticas para gastar poucos tokens

1. **AGENTS.md curto** e documentos por assunto: o agente lê só o que a tarefa pede.
2. **Templates e geradores** (`new:mechanic`) em vez de escrever estrutura do zero.
3. **Conteúdo como dados, validado por script.** Ninguém precisa ler 40 salas para saber se estão certas.
4. **Testes como especificação.** O teste anti-chute e o schema Zod dizem "pronto" sem precisar de revisão longa.
5. **Decisões registradas** ([DECISOES.md](DECISOES.md)) evitam que cada agente rediscuta a stack.
6. **Tarefas pequenas e verticais**, uma branch por tarefa, `/compact` entre tarefas longas.
7. **Screenshot pontual** (Playwright) em vez de descrever a UI em texto.
8. **Não ler binários nem `public/assets`.** Use o validador.
