# Dino Fuga — A Guardiã dos Filhotes (nome provisório)

Jogo educativo de **escape room matemático** para uma criança do **2º ano do Ensino Fundamental** (7–8 anos),
alinhado à **BNCC**, desenhado para um perfil de atenção com **indícios de TDAH** e com enigmas **à prova de chute**.

A jogadora é a nova **Guardiã do Museu dos Dinossauros**. O Relógio do Tempo quebrou, e ovos de dinossauros brasileiros
ficaram trancados em salas cheias de cadeados. Cada cadeado é um problema de matemática. Resolver um problema é a
única forma de abrir a porta. A conta não é uma prova colocada antes da diversão: é o próprio cadeado.

## Status

Fase: **M0 (fundação técnica)**. O M0-1 está pronto. Veja [docs/ROADMAP.md](docs/ROADMAP.md).

## Como rodar

```bash
nvm use                                 # Node 26 (definido em .nvmrc)
npm install
npx playwright install chromium firefox # navegadores dos testes E2E (só na primeira vez)
npm run dev                             # abre o jogo em http://localhost:5173
npm run check                           # typecheck + lint + testes de unidade
npm run e2e                             # testes no perfil de tablet Android e de notebook
```

Para jogar no Android pela mesma rede Wi-Fi: `npm run dev -- --host` e abra no Chrome o endereço "Network" que
aparecer no terminal (detalhes em [docs/ARQUITETURA.md §10](docs/ARQUITETURA.md)).

## Documentos (leia na ordem de que precisar, não todos)

| Documento | Para quê |
|---|---|
| [AGENTS.md](AGENTS.md) | Regras para as IAs que desenvolvem o jogo (curto, sempre lido) |
| [docs/GDD.md](docs/GDD.md) | Game design: história, mundos, ciclo de jogo, recompensas, sessão |
| [docs/PEDAGOGIA.md](docs/PEDAGOGIA.md) | Fundamentos com evidência, diretrizes para TDAH, contrato anti-chute, dicas, feedback |
| [docs/CURRICULO.md](docs/CURRICULO.md) | Mapa BNCC 2º ano → mundos → níveis de dificuldade → erros comuns |
| [docs/ENIGMAS.md](docs/ENIGMAS.md) | Catálogo de mecânicas de enigma (o que implementar) |
| [docs/ARQUITETURA.md](docs/ARQUITETURA.md) | Stack, estrutura de pastas, contratos de código, motor adaptativo |
| [docs/ASSETS.md](docs/ASSETS.md) | Arte, áudio, fontes, narração e licenças |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Marcos, backlog e Definição de Pronto |
| [docs/DECISOES.md](docs/DECISOES.md) | Registro de decisões (ADRs curtos) — não rediscutir sem motivo novo |
| [docs/PLAYTEST.md](docs/PLAYTEST.md) | Roteiro para a família observar as sessões de jogo e registrar o que viu |
