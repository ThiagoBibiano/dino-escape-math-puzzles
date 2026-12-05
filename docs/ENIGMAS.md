# Catálogo de enigmas (mecânicas)

Cada mecânica é uma pasta em `src/mechanics/<id>/` (contrato em ARQUITETURA §4). Ela **reusa manipuláveis**, não
redesenha. A coluna "Chute" é o pior caso de `guessChance` no nível 1. Tudo precisa ficar ≤ 0,05.

**Legenda:** ⭐ = faz parte da fatia vertical (M1) · Manipuláveis: `blocks` (material dourado), `lockWheels` (rodas de
cadeado C/D/U), `numpad`, `numberLine`, `tenFrame`, `balance`, `coins`, `clock`, `calendar`, `grid`, `ruler`, `chart`,
`dragSlots` (encaixes de arrastar).

**Regra dos manipuláveis:** as peças de contar são simples (formas lisas, uma cor só). O tema dinossauro fica no
cenário, não nas peças. Dinheiro realista só aparece para **reconhecer** moedas e cédulas (PEDAGOGIA §1).

## Mundo 1 — Ala dos Ossos

| id | Nome no jogo | Como joga | Manipuláveis | Chute |
|---|---|---|---|---|
| ⭐ `place-value-lock` | **Cofre dos Ossos** | Modo A: o cofre mostra ossos agrupados em blocos, e ela gira as rodas C/D/U. Modo B: o cofre mostra um número, e ela monta com material dourado. Nível 5: decomposição não canônica | `blocks`, `lockWheels` | ≤ 1/100 |
| ⭐ `bone-order` | **Prateleira do Esqueleto** | Arrastar 4–6 ossos numerados para os nichos, em ordem crescente ou decrescente (o sentido é sorteado e narrado) | `dragSlots` | 1/24 (4 itens) |
| `nest-estimate` | **Ninho Gigante** | ① Estimar (faixa aceita ±20%, sem penalidade) ② Contar circulando grupos de 10 com o dedo ③ Comparar com a estimativa. Só o passo ② conta para o anti-chute | `tenFrame`, `numpad` | ≤ 1/100 |
| `number-line-estimate` | **Estimar na Reta** | Marcar onde ficam **2 números** numa reta só com as pontas (0–100 e, depois, 0–1000). A tolerância começa em ±10% da reta e vai até ±5%. Depois de marcar, a reta mostra os números de 10 em 10 e ela compara com a sua estimativa (Siegler & Opfer 2003) | `numberLine` | ≤ 0,2² = 0,04 |
| `match-pairs` | **Quem tem mais?** | Ligar pares 1 a 1 entre duas coleções. Depois dizer **quantos a mais** | `dragSlots`, `numpad` | ≤ 1/20 |

## Mundo 2 — Rio das Somas

| id | Nome | Como joga | Manipuláveis | Chute |
|---|---|---|---|---|
| ⭐ `stepping-stones`* | **Ponte de Pedras** | Ver Mundo 3. Usada no M1 com passo +10/+1 para conectar com valor posicional | `numberLine`, `numpad` | ≤ 1/100 |
| `volcano-balance` | **Balança do Vulcão** | Equilibrar a balança: de um lado o ovo pesando *a* e a pedra *?*; do outro *b*. Ela arrasta pesos de 1, 5, 10 e 100. Aceita qualquer combinação cuja soma esteja certa | `balance` | ≤ 1/50 |
| `number-line-jumps` | **Saltos do Dino** | Levar o dino de *a* até *b* planejando saltos (+10, +1, −1). A resposta é o **total pulado**, e o caminho fica visível (a estratégia aparece) | `numberLine` | ≤ 1/50 |
| `story-problem` | **Recado do Tico** | O Tico narra um problema curto. **Chave dupla:** ① montar o modelo de barras (qual parte falta) ② calcular | `chart` (barras), `numpad`, `blocks` | ≤ 1/200 |
| `flash-facts` | **Relâmpago** (opcional) | 5 fatos dominados, com um tempo visual suave **e opcional**. Só para fluência | `numpad` | ≤ 1/20 por fato |

## Mundo 3 — Floresta dos Padrões

| id | Nome | Como joga | Manipuláveis | Chute |
|---|---|---|---|---|
| `stepping-stones` | **Ponte de Pedras** | Sequência numérica com 2–3 pedras faltando (crescente/decrescente, passos 1, 2, 5, 10, ou recursiva) | `numberLine`, `numpad` | ≤ (1/100)² |
| `pattern-necklace` | **Colar de Sementes** | Completar 3 contas faltantes de um padrão ABB/ABC. Depois **separar a "unidade que se repete"** (arrastar as contas que formam a regra) | `dragSlots` | ≤ 1/64 |

## Mundo 4 — Ninhal dos Grupos

| id | Nome | Como joga | Manipuláveis | Chute |
|---|---|---|---|---|
| `egg-groups` | **Ninhos Iguais** | "4 ninhos com 3 ovos": arrastar os ovos para formar os grupos iguais **e** digitar o total (chave dupla). Modo inverso: dado o total, descobrir quantos ninhos | `dragSlots`, `numpad` | ≤ 1/500 |
| `fair-share` | **Partilha Justa** | Dividir frutas igualmente entre 2 ou 3 filhotes arrastando (metade e terça parte), ou clonar o lanche (dobro e triplo) | `dragSlots`, `numpad` | ≤ 1/50 |

## Mundo 5 — Caverna das Formas

| id | Nome | Como joga | Manipuláveis | Chute |
|---|---|---|---|---|
| `shape-silhouette` | **Portal de Cristal** | Encaixar 4–5 peças (figuras planas) em silhuetas **giradas e de tamanhos variados**. Depois nomear uma delas (ouvindo opções narradas) | `dragSlots` | ≤ 1/120 |
| `shape-sort` | **Baú de Sólidos** | Classificar 5–6 objetos do mundo real (bola, lata, dado, casquinha) nas caixas cubo/esfera/cilindro/cone/pirâmide/bloco | `dragSlots` | ≤ 6⁻⁵ |
| `dino-path` | **Trilha do Filhote** | Programar o caminho do filhote numa grade (frente / vira à direita / vira à esquerda) até o ovo, usando pontos de referência ("passe pela pedra"). Modo mapa: desenhar o caminho na planta | `grid` | ≤ 1/100 |

## Mundo 6 — Mercado do Vulcão

| id | Nome | Como joga | Manipuláveis | Chute |
|---|---|---|---|---|
| `market-pay` | **Barraca de Frutas** | Pagar o valor exato arrastando moedas e cédulas (qualquer combinação válida é aceita). Níveis altos: calcular o troco | `coins`, `numpad` | ≤ 1/50 |
| `ruler-measure` | **Fita do Pescoço** | Medir objetos com pegadas (unidade não padronizada) e depois com régua (cm). A régua tem ímã no zero no nível 1 e fica livre depois | `ruler`, `numpad` | ≤ 1/30 |
| `mass-capacity` | **Balança e Jarras** | Ordenar 4 objetos por massa ou capacidade **e** escolher a unidade de cada um (g/kg, mL/L) | `balance`, `dragSlots` | ≤ 1/96 |

## Mundo 7 — Torre do Relógio

| id | Nome | Como joga | Manipuláveis | Chute |
|---|---|---|---|---|
| `hatch-calendar` | **Calendário de Chocagem** | "O ovo choca em 9 dias. Hoje é dia 12." Ela toca no dia certo, contando no calendário (pode atravessar o fim do mês nos níveis altos) | `calendar` | ≤ 1/30 |
| `digital-clock` | **Relógio da Torre** | Ajustar o relógio digital (botões ▲▼ de horas e minutos) para o horário de fim, dado o início e a duração | `clock` | ≤ 1/288 |

## Mundo 8 — Observatório

| id | Nome | Como joga | Manipuláveis | Chute |
|---|---|---|---|---|
| `bar-chart` | **Mapa das Estrelas** | Ler: "quantas estrelas a mais no grupo azul?" (resposta construída). Construir: transformar uma contagem com tracinhos em colunas, arrastando a altura | `chart`, `numpad` | ≤ 1/20⁴ (construir) |
| `two-way-table` | **Tabela do Telescópio** | Achar o código do cadeado cruzando linha × coluna em 2–3 perguntas | `numpad` | ≤ 1/100 |
| `chance-jar` | **Pote de Estrelas** | Pote com 9 estrelas amarelas e 1 azul, e outros cenários. Classificar 5 eventos em impossível / pouco provável / muito provável | `dragSlots` | 3⁻⁵ |

## Transversal

| id | Nome | Como joga | Chute |
|---|---|---|---|
| `tico-mistake` | **O Tico errou?** | O Tico mostra uma resolução **com um erro comum** (da biblioteca de erros). Ela ① toca no passo errado ② corrige o valor. Funciona para qualquer habilidade que tenha erros comuns cadastrados. **Só aparece para habilidades no estado "praticando"**, nunca na primeira apresentação | ≤ 1/(passos × 100) |
| `pose-for-tico` | **Crie um enigma para o Tico** | Cobre o "elaborar problemas" da BNCC (EF02MA06/07/08). Ela escolhe um cartão de situação (juntar, tirar, comparar, grupos iguais), monta os números com blocos e diz a resposta. O Tico resolve, às vezes errando, e ela confere | ≤ 1/100 (a resposta dela é conferida pelo cálculo) |
| `exit-door` | **Porta Final** | Meta-enigma que **reaproveita uma mecânica** com parâmetros vindos das chaves da sala (por exemplo, `bone-order` com os 4 números obtidos). Não é uma mecânica nova | herdado |

## Modelo de ficha (para propor uma mecânica nova)

```md
### `<id>` — <Nome no jogo>
- BNCC: EF02MAxx (+ sub-habilidade)
- Fantasia (1 frase): ...
- Interação: ... (resposta construída? chave dupla?)
- Manipuláveis: reutilizados [...] / novos [...]
- Parâmetros por nível 1..5: ...
- guessChance no pior caso: ... (≤ 0,05)
- Erros comuns diagnosticados: [...]
- Escada de dicas (1–4) e passos do Modo Pensar: ...
```
