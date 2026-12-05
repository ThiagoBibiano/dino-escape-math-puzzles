# AGENTS.md — instruções para agentes de IA

Jogo web educativo (escape room + matemática do 2º ano, BNCC) para uma criança de 7–8 anos com indícios de TDAH.
Leia **só** os documentos que a sua tarefa exige. O mapa está no [README.md](README.md).

## Regras inegociáveis (produto)

1. **Contrato anti-chute** ([docs/PEDAGOGIA.md §4](docs/PEDAGOGIA.md)): toda instância de enigma tem `guessChance ≤ 0.05`;
   no máximo 2 tentativas por instância; depois disso entra o Modo Pensar e a instância é **regenerada** com números novos.
   Isso é verificado por teste; não remova o teste.
2. **Nada de pressão de tempo** por padrão. Cronômetro só em modo opcional, ativado pelos responsáveis.
3. **Todo texto exibido também é narrado** (com botão 🔊 de repetir). No máximo cerca de 12 palavras por instrução na tela.
4. **O erro nunca é punido**: sem som de buzina, sem "ERRADO", sem perda de itens. O feedback diz qual foi o erro
   (com base na lista de erros comuns) e oferece uma dica.
5. **Elogio específico ao processo, sem exagero e nunca à inteligência** ("Você usou a reta, boa estratégia!", e não
   "Você é gênio!" nem "INCRÍVEL!!!"). **Nenhuma recompensa pode depender de errar.** Nenhuma dica de palavra-chave.
6. **Área de toque ≥ 64 px**, no máximo 7 elementos interativos por tela, um foco de animação por vez,
   respeitar `prefers-reduced-motion`. Tudo funciona com **toque, mouse e teclado**, sem depender de *hover*.
   Alvos: Chrome no Android e navegadores de notebook (ARQUITETURA §10).
7. **Privacidade**: nada sai do aparelho. Sem conta, sem analytics, sem anúncios, sem compras.
8. Asset novo **só** com entrada em `public/assets/CREDITOS.md` e licença compatível ([docs/ASSETS.md](docs/ASSETS.md)).

## Arquitetura em uma frase

Cada **mecânica** sabe três coisas: *gerar* uma instância, *conferir* a resposta e *desenhar* a tela. O **PuzzleRunner**
aplica toda a pedagogia (tentativas, dicas, anti-chute, telemetria, recompensa). Salas e mundos são **dados (JSON)**
validados por Zod. Detalhes em [docs/ARQUITETURA.md](docs/ARQUITETURA.md).

- Para adicionar uma **sala**, crie um JSON em `content/`. Nenhum código muda.
- Para adicionar uma **mecânica**, rode `npm run new:mechanic <id>` e preencha o modelo criado (gerar, conferir, dicas, View, testes).
- Para adicionar um **manipulável** (blocos, reta, moedas…), crie um componente em `src/manipulatives/`, reutilizável por várias mecânicas.

## Convenções

- Código, identificadores e nomes de arquivo em **inglês**. Conteúdo, UI, falas e documentação em **pt-BR**.
- Nomes e falas **sem duplo sentido no português do Brasil** (ex.: nada de "saco" ou títulos com "ovos"); regra em
  [docs/PEDAGOGIA.md §7](docs/PEDAGOGIA.md).
- TypeScript `strict`, sem `any`. Funções puras em `generate`/`check` (sem DOM e sem `Math.random`; use o `rng` recebido).
- Arquivos pequenos (até cerca de 200 linhas). Um módulo por pasta, com `index.ts` público.
- Não leia arquivos binários nem a pasta `public/assets/**`. Para conferir assets, use `npm run validate:content`.

### Glossário (pt-BR → código)

| pt-BR | código | | pt-BR | código |
|---|---|---|---|---|
| Mundo | `world` | | Dica | `hint` |
| Sala | `room` | | Escada de dicas | `hintLadder` |
| Enigma (instância) | `puzzle` | | Modo Pensar | `thinkMode` |
| Mecânica | `mechanic` | | Erro comum | `misconception` |
| Manipulável | `manipulative` | | Habilidade (BNCC) | `skill` |
| Porta final | `exitDoor` | | Ninho (coleção) | `nest` |
| Fala/narração | `line` / `voiceLine` | | Responsáveis | `parent` |

## Comandos

Node 26 (`.nvmrc`; rode `nvm use` antes).

- Já existem: `npm run dev` · `npm run check` (typecheck + lint + test + validate:content) · `npm run lint:fix` ·
  `npm run build` · `npm run e2e` (Firefox local só com `E2E_FIREFOX=1`; no CI roda sempre) ·
  `npm run validate:content` (schemas Zod em `src/content/` + referências cruzadas) ·
  `npm run new:mechanic <id>` (copia `src/mechanics/_template/`; o registro acha a pasta sozinho).
- Chegam no M0: `npm run voice:manifest` · `npm run voice`.

## Definição de Pronto (toda tarefa)

- [ ] `npm run check` passa (e `validate:content`, quando existir)
- [ ] Mecânica nova: teste de propriedade com 500 sementes (instância válida, solucionável, `guessChance ≤ 0.05`)
- [ ] Tela nova: screenshot no Playwright nos projetos `android-tablet` e `notebook`, conferida visualmente
- [ ] Todo texto novo tem id de fala em `content/lines/pt-BR.json` e áudio gerado (`npm run voice`)
- [ ] Atualizar a seção "Status" do [docs/ROADMAP.md](docs/ROADMAP.md) (uma linha)

## Fluxo de trabalho econômico

- Uma tarefa do ROADMAP por sessão e por branch, sempre pequena e vertical.
- Comece pelo modelo e pelos tipos. Não invente uma estrutura paralela à que já existe.
- Decisões já tomadas estão em [docs/DECISOES.md](docs/DECISOES.md). Só reabra uma delas se houver fato novo e, nesse caso, registre um ADR.
- Na dúvida pedagógica, siga [docs/PEDAGOGIA.md](docs/PEDAGOGIA.md). Se ele não cobrir o caso, pergunte aos responsáveis em vez de adivinhar.
