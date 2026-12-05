# Arquitetura

Objetivo: crescer **adicionando dados e módulos pequenos**, sem mexer no núcleo. Cada camada tem um contrato tipado e
um teste que o protege. Isso permite que várias IAs trabalhem em paralelo sem quebrar o trabalho umas das outras.

## 1. Stack

| Camada | Escolha | Por quê |
|---|---|---|
| Linguagem | **TypeScript** (`strict`) | Os tipos funcionam como contratos que as IAs respeitam. Os erros aparecem na compilação, não no playtest |
| UI/render | **React + SVG/DOM** | Os enigmas são interfaces (arrastar, girar, montar). DOM e SVG dão texto nítido, acessibilidade e testes fáceis. É também o código que os modelos geram com mais confiabilidade |
| Build | **Vite** | Rápido e sem configuração complexa |
| Estado | **Zustand** | Mínimo, sem boilerplate |
| Schemas | **Zod** | Valida conteúdo JSON, saves e parâmetros. Os tipos são gerados dos schemas (uma fonte única) |
| Áudio | **Howler.js** | Sprites de efeitos, música e narração; desbloqueio de áudio no iOS |
| Animação | CSS + **Motion** (só em transições) | Respeita `prefers-reduced-motion` |
| Arrastar | Pointer Events + hook próprio `useDrag` com encaixe | Funciona com toque e mouse sem depender de uma biblioteca pesada |
| Persistência | IndexedDB via **idb-keyval** | Offline. Save versionado, com migrações |
| Offline/instalação | **vite-plugin-pwa** | Instala no tablet como um app |
| Testes | **Vitest** + **fast-check** (propriedades) + **Playwright** (E2E + screenshots) | Comprovam o contrato anti-chute e a UI |
| Lint/format | **Biome** | Uma ferramenta só, com configuração curta |
| Deploy | Site estático (GitHub Pages ou Cloudflare Pages) ou só local | Custo zero. O HTTPS permite instalar o PWA no Android |
| Plataformas | Chrome no Android + notebook (Chrome, Edge ou Firefox) | Ver §10 |
| Voz (build) | **Kokoro-82M**, voz `pf_dora` (feminina pt-BR, Apache-2.0), gerada offline por script Python | O jogo só toca arquivos, então soa igual em todo aparelho (§8, ADR-009) |

Versões exatas fixadas no `package.json` no M0-1: React 19.3, Vite 8.4, **TypeScript 7.0** (compilador nativo),
Vitest 5.1, Playwright 1.65, Biome 2.6, sobre **Node 26 LTS** (`.nvmrc`). O **Phaser** fica para o futuro, caso alguma sala precise de
um minijogo de ação: ele entraria como um `<canvas>` dentro de uma mecânica, sem mudar o resto (ver DECISOES).

## 2. Estrutura de pastas

```
src/
  app/                 # shell, rotas (map, room, nest, parents), providers
  engine/
    runner/            # PuzzleRunner: tentativas, dicas, anti-chute, Modo Pensar, telemetria, recompensa
    adaptive/          # notas por habilidade, seleção de nível, Leitner, mistura da Expedição
    session/           # Expedição do dia, limites de tempo, pausas
    save/              # schema do save, migrações, export/import
    audio/             # sfx, música, narração (voiceLine por id + números dinâmicos)
    rng.ts             # RNG com semente (mulberry32): instâncias reproduzíveis
  mechanics/
    types.ts           # contrato: MechanicLogic, MechanicDef, HintLadder, GuidedStep, SkillId, GUESS_CHANCE_LIMIT
    contract.ts        # teste de contrato (500 sementes) aplicado a toda pasta por contract.test.ts
    _template/         # modelo copiado por new:mechanic; é uma mecânica que funciona, fora do registro
    <id>/              # uma pasta por mecânica (ver §4)
    registry.ts        # registro: id → definição; encontra as pastas sozinho (import.meta.glob, ADR-012)
  manipulatives/       # blocks, lockWheels, numpad, numberLine, tenFrame, coins, clock, calendar, grid, ruler, chart, dragSlots
  ui/                  # design system: tokens.css, Stage (palco + escala), Button, SpeechBubble, RotateNotice,
                       # LineText/getLine (todo texto vem das falas), NarratorContext; depois Panel, Inventory, Bob
  content/             # schemas Zod do conteúdo (fonte dos tipos) + validação cruzada; roda também no Node
content/
  skills.json          # grafo BNCC (habilidades + pré-requisitos)
  misconceptions.json  # biblioteca de erros comuns (feedback + dica)
  dinos.json           # filhotes + cards de fóssil
  lines/pt-BR.json     # todas as falas, com id
  worlds/<world-id>/world.json
  worlds/<world-id>/rooms/<room-id>.json
public/assets/         # img/, audio/, fonts/ + CREDITOS.md (obrigatório)
tools/
  new-mechanic.ts      # scaffold de mecânica a partir de template
  validate-content.ts  # valida JSON, ids cruzados, falas, assets e licenças
  voice/
    manifest.ts        # falas + números 0–1000 por extenso → build/voice-manifest.json (com hash)
    render.py          # Kokoro pf_dora: gera só o que mudou → public/assets/audio/vo/*.ogg
tests/e2e/             # Playwright
```

## 3. Fluxo em tempo de execução

```
Expedição (session) ──► adaptive.pickRoomOptions() ──► Mapa (ela escolhe)
        │
        ▼
RoomScene (lê room.json) ──► hotspot tocado ──► PuzzleRunner(mechanic, params do nível escolhido pelo adaptive)
                                                     │  generate(rng) → View → resposta
                                                     │  check() + diagnose() → feedback / escada de dicas
                                                     │  detector de chute → Modo Pensar → regenerate
                                                     ▼
                                          evento de telemetria (local) ──► adaptive.update() ──► save
```

## 4. Contrato de mecânica

A fonte de verdade é [src/mechanics/types.ts](../src/mechanics/types.ts). Resumo:

```ts
defineMechanic<P, I, A>({
  id,                          // kebab-case, igual ao nome da pasta
  skills,                      // SkillId: "EF02MA06" ou "EF02MA06.add-regroup" (anos iniciais, EF01–EF05)
  params,                      // z.ZodType<P>: valida o nível + os ajustes do room.json
  levels,                      // Record<1..5, P>: trajetória de dificuldade
  generate(rng, params),       // PURA: sem DOM, sem Math.random
  check(instance, answer),     // PURA
  solve(instance),             // uma resposta certa: teste de contrato e E2E; nunca aparece na tela
  diagnose?(instance, answer), // → id de erro comum (CURRICULO §3)
  guessChance(instance),       // contrato: ≤ GUESS_CHANCE_LIMIT (0,05)
  expectedTimeMs(instance),    // base do detector de chute
  hints(instance, rng),        // HintLadder: [focus, strategy, concrete, example]; o tipo impõe a ordem
  guided(instance),            // GuidedStep[]: passos do Modo Pensar, sempre com resposta numérica
  View,                        // FC<MechanicViewProps>: desenha, aplica a dica ativa, emite onAnswer/onAction
})
```

**Reprodutibilidade:** uma instância é sempre recriada a partir de (mecânica, params, semente). O Runner sorteia a
semente com `randomSeed()` e a guarda no save e na telemetria; `createRng(semente)` faz o resto
([src/engine/rng.ts](../src/engine/rng.ts)).

**Pasta de uma mecânica** (criada por `npm run new:mechanic <id>`, que copia [_template](../src/mechanics/_template/)
e troca o id; ela já nasce compilando e com testes verdes):

```
src/mechanics/place-value-lock/
  generate.ts       # params, níveis e gerador
  check.ts          # check, solve, diagnose, guessChance, expectedTimeMs
  hints.ts          # escada de dicas + guided
  logic.ts          # export `logic`: tudo menos a View (o Node carrega daqui; sem React)
  View.tsx          # composição de manipuláveis
  index.ts          # export `mechanic`: logic + View
  place-value-lock.test.ts   # casos concretos desta mecânica
```

Os arquivos puros importam com a extensão `.ts` (o Biome exige), porque o `validate:content` os carrega direto no
Node para conferir os `params` das salas. Para apagar uma mecânica, basta apagar a pasta.

**Teste de contrato:** [contract.test.ts](../src/mechanics/contract.test.ts) roda
[contract.ts](../src/mechanics/contract.ts) com 500 sementes para **toda** pasta, sem precisar de cadastro: params
válidos nos 5 níveis, mesma semente → mesma instância, `check(solve(i))`, `diagnose` não acusa a resposta certa,
`0 < guessChance ≤ 0,05`, escada na ordem com exemplo ≠ instância e passos do Modo Pensar com resposta inteira ≥ 0.

A mecânica **não** implementa tentativas, dicas na tela, recompensa, som nem save. Tudo isso é do `PuzzleRunner`.
Assim as regras pedagógicas ficam num só lugar e mudam de uma vez para todo o jogo.

## 5. Conteúdo como dados

```jsonc
// content/worlds/bones/rooms/bones-01.json
{
  "id": "bones-01",
  "world": "bones",
  "title": "line:bones01.title",              // sempre id de fala, nunca texto solto
  "background": "img/bones/room01.webp",
  "focusSkills": ["EF02MA01", "EF02MA04"],
  "intro": "line:bones01.intro",
  "puzzles": [
    { "id": "safe",  "mechanic": "place-value-lock", "hotspot": { "x": 0.22, "y": 0.58 },
      "levelRange": [1, 3], "reward": "key-green" },
    { "id": "shelf", "mechanic": "bone-order",       "hotspot": { "x": 0.70, "y": 0.40 },
      "levelRange": [1, 2], "params": { "count": 4 }, "reward": "key-blue" },
    { "id": "river", "mechanic": "stepping-stones",  "hotspot": { "x": 0.50, "y": 0.80 },
      "levelRange": [1, 2], "params": { "steps": [10, 1] }, "reward": "key-yellow" }
  ],
  "decor": [{ "hotspot": { "x": 0.9, "y": 0.2 }, "reaction": "sfx:bat-squeak" }],
  "exitDoor": { "mechanic": "bone-order", "paramsFrom": "rewardValues", "requires": ["key-green", "key-blue", "key-yellow"] },
  "rescue": { "dino": "staurikosaurus", "line": "line:bones01.rescue" }
}
```

```jsonc
// content/skills.json (trecho)
{ "id": "EF02MA06.add-regroup", "bncc": "EF02MA06", "label": "Somar com reagrupamento até 99",
  "requires": ["EF02MA04.decompose-2d", "EF02MA05.facts-20"] }
```

- `levelRange` limita o que o motor adaptativo pode escolher naquela sala. O nível exato é decidido em tempo real.
- Os formatos exatos estão em [src/content/schemas.ts](../src/content/schemas.ts). Uma fala em `lines/pt-BR.json` é
  `"chave": "texto"` (narradora) ou `"chave": { "text": "...", "speaker": "bob" }`; o conteúdo a chama de `line:chave`.
- `tools/validate-content.ts` verifica: schema Zod (chave desconhecida também é erro); ids únicos; pasta e nome de
  arquivo iguais aos ids; `mechanic` registrada; `params` válidos em cada nível do `levelRange`; chaves da porta dadas
  por enigmas da sala; `line:*` existe em `lines/pt-BR.json`; habilidade existe no grafo, sem ciclos; dino existe;
  asset existe e tem crédito com licença aceita; até 4 alvos por sala (os 3 fixos completam os 7) a ≥ 64 px um do
  outro; falas sem as palavras barradas pelas regras 4 e 5 e pela PEDAGOGIA §7 ([wording.ts](../src/content/wording.ts)).
  Os erros de schema aparecem primeiro; as referências cruzadas são conferidas quando todos os arquivos carregam.

## 6. Motor adaptativo (implementação)

- `SkillState { rating: number; attempts: number; cleanSuccesses: {sessionId, at}[]; leitnerBox: 0..4; nextReview?: date }`
- `expectedSuccess(rating, levelDifficulty) = 1 / (1 + 10^((difficulty − rating)/400))`
- `update`: K = 32 nas primeiras 20 tentativas e 16 depois. Resultado: 1 (limpo), 0,5 (com dica), 0 (erro/Modo Pensar).
- `pickLevel(skill, range)`: escolhe o nível cuja `expectedSuccess` esteja mais perto de 0,8.
- `pickRoomOptions()`: 2–3 salas destravadas, priorizando Foco da semana > habilidades em aprendizagem > revisão vencida.
- Todas são funções puras, com testes de unidade e cenários simulados (jogadora "fraca", "média" e "forte").

## 7. Save e evolução

- `SaveV{n}` com um schema Zod por versão e uma função `migrate(n → n+1)` testada. **Nunca quebrar o save**: a jogadora
  perder filhotes seria devastador.
- Telemetria local: `{ ts, roomId, puzzleId, mechanic, skill, level, seed, answer, correct, misconception?, hintsUsed, timeMs, guessFlag }`.
  Guarda as últimas 5000 tentativas. Essa telemetria alimenta o painel dos responsáveis e os ajustes de balanceamento.
- Export/import do save em JSON pela Área dos Responsáveis.

## 8. Áudio e narração

**Voz do MVP:** Kokoro-82M com a voz `pf_dora` (feminina, pt-BR), gerada **no momento do build**, no notebook de
desenvolvimento. O jogo só toca arquivos prontos, por isso soa igual no Android e no notebook, inclusive offline
(ADR-009).

**Pipeline**
1. `npm run voice:manifest` (`tools/voice/manifest.ts`) lê `content/lines/pt-BR.json` e gera
   `build/voice-manifest.json` com `{ id, text, hash }` de cada fala. Inclui também os **números de 0 a 1000 por
   extenso** (`num.345` → "trezentos e quarenta e cinco"), usando a mesma função `numberToWordsPtBR` do jogo (uma
   fonte só, com teste).
2. `npm run voice` (`tools/voice/render.py`) gera no Kokoro **apenas o que mudou de hash**, converte para Ogg Opus mono
   (ffmpeg), corta o silêncio das pontas, normaliza o volume e grava `public/assets/audio/vo/<id>.ogg` + `vo-index.json`.
3. Os arquivos de voz entram no commit. O jogo não depende de Python para rodar.

**Regras de fala**
- **Prefira falas sem números.** O número aparece grande na tela e é lido quando ela toca nele (clipe `num.<n>`). Isso
  também treina o nome dos números.
- Quando o número precisa estar na frase, use um modelo com espaço: `"O ovo choca em {n} dias"` toca
  `prefixo → num.9 → sufixo`, um atrás do outro.
- **Bob:** a mesma voz, mais aguda e um pouco mais rápida (`speed` do Kokoro + ajuste de tom no ffmpeg). Assim
  personagem e narradora soam diferentes sem precisar de uma segunda voz.

**Ordem de busca do `voiceLine(id)`:** pacote da família (`vo-family/<id>.ogg`) → pacote gerado (`vo/<id>.ogg`) →
Web Speech API (último recurso, com aviso no console). Desse jeito, as falas gravadas pela família substituem as
geradas aos poucos, sem mexer no código.

Canais separados (voz, efeitos, música), cada um com seu volume. A música abaixa sozinha enquanto a voz fala.

## 9. Pontos de extensão (crescimento orgânico)

| Quero… | Faço… | Toco no núcleo? |
|---|---|---|
| Nova sala | JSON em `content/worlds/*/rooms/` | Não |
| Novo mundo | `world.json` + salas + engrenagem | Não |
| Nova mecânica | `npm run new:mechanic <id>` + ficha no ENIGMAS.md | Não (o registro encontra a pasta) |
| Novo manipulável | Componente em `src/manipulatives/` + story de screenshot | Não |
| Novo erro comum | Entrada em `misconceptions.json` + `diagnose` da mecânica | Não |
| Novo dino | Entrada em `dinos.json` + arte | Não |
| Outro idioma | `lines/<lang>.json` | Não |
| Minijogo de ação | Mecânica com `<canvas>` (Phaser) dentro da View | Não |
| Nova regra pedagógica | `engine/runner` ou `engine/adaptive` + ADR | **Sim** (raro e deliberado) |
| Voz gravada pela família | Arquivos em `audio/vo-family/<id>.ogg` | Não |

## 10. Plataformas e entrada

| | Android (principal) | Notebook |
|---|---|---|
| Navegador | Chrome | Chrome, Edge ou Firefox |
| Instalação | PWA "Adicionar à tela inicial": abre em tela cheia, travado na horizontal | PWA pelo Chrome ou Edge, ou o botão ⛶ de tela cheia do próprio jogo |
| Entrada | Toque | Mouse ou touchpad + **teclado** |

- **Palco fixo escalado:** toda a interface é desenhada num palco lógico de 1280×800 (proporção 16:10). Esse palco é
  escalado por inteiro para caber na tela, com bordas decoradas se sobrar espaço. O layout fica idêntico em todos os
  aparelhos, e as IAs só precisam testar um tamanho lógico. Na menor tela suportada (1024×600), um alvo de 64 px
  lógicos ainda fica com 48 px reais ou mais.
- **Pointer Events** tratam toque e mouse do mesmo jeito. Nenhuma informação pode depender de *hover*, que não existe
  no toque.
- **Teclado no notebook:** os algarismos digitam no `numpad` e no `lockWheels`, ↑↓ giram a roda selecionada, Enter
  confirma, Espaço repete a fala e Esc pausa. O foco fica sempre visível.
- **Android na vertical:** aparece uma tela pedindo para girar o aparelho (com o Bob deitado de lado).
- **Cada aparelho tem o seu save** (ADR-006). Para levar o progresso de um para o outro: Área dos Responsáveis →
  Exportar → Importar no outro aparelho. Se ela alternar muito entre os dois, vale avaliar uma sincronização simples
  (num ADR futuro).
- **Teste no aparelho real:** rode `npm run dev -- --host` e abra o IP do notebook no Chrome do Android, na mesma rede
  Wi-Fi. Para depurar, use `chrome://inspect` com cabo USB. A instalação do PWA só funciona na versão publicada
  (HTTPS).
- **Playwright** com dois projetos: `android-tablet` (`Galaxy Tab S4 landscape`) e `notebook` (Desktop Chrome,
  1366×768), mais um teste rápido (smoke) no Firefox.
