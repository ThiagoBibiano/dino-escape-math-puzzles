# Currículo — BNCC 2º ano (Matemática) → jogo

Os ids de habilidade no código usam o código BNCC, com sub-habilidade opcional: `EF02MA06.add-regroup`.
O grafo de pré-requisitos fica em `content/skills.json` (formato em ARQUITETURA §5).

## 1. Habilidades e onde aparecem

| BNCC | Habilidade (resumo) | Mundo | Mecânicas (ENIGMAS.md) |
|---|---|---|---|
| EF02MA01 | Comparar e ordenar naturais até centenas (valor posicional, função do zero) | 1 | `place-value-lock`, `bone-order`, `number-line-estimate` |
| EF02MA02 | Estimar e contar coleções até 1000 | 1 | `nest-estimate` |
| EF02MA03 | Comparar quantidades (correspondência): quantos a mais/a menos | 1, 2 | `match-pairs` |
| EF02MA04 | Compor e decompor números de até 3 ordens (material manipulável) | 1 | `place-value-lock` |
| EF02MA05 | Fatos básicos de adição e subtração; cálculo mental | 2 | `volcano-balance`, `number-line-jumps`, `flash-facts`* |
| EF02MA06 | Problemas de adição e subtração (juntar, acrescentar, separar, retirar) até 3 ordens | 2 | `story-problem`, `volcano-balance`, `pose-for-tico` |
| EF02MA07 | Multiplicação por 2, 3, 4 e 5 como soma de parcelas iguais (resolver e elaborar) | 4 | `egg-groups`, `pose-for-tico` |
| EF02MA08 | Dobro, metade, triplo e terça parte (resolver e elaborar) | 4 | `fair-share`, `pose-for-tico` |
| EF02MA09 | Sequências crescentes e decrescentes com regularidade | 3 | `stepping-stones` |
| EF02MA10 | Descrever padrão de sequências repetitivas e recursivas | 3 | `pattern-necklace` |
| EF02MA11 | Elementos ausentes em sequências | 3 | `stepping-stones`, `pattern-necklace` |
| EF02MA12 | Localização e deslocamento com pontos de referência e mudança de direção | 5 | `dino-path` |
| EF02MA13 | Esboçar roteiros e plantas simples | 5 | `dino-path` (modo mapa) |
| EF02MA14 | Figuras espaciais (cubo, bloco, pirâmide, cone, cilindro, esfera) | 5 | `shape-sort` |
| EF02MA15 | Figuras planas (círculo, quadrado, retângulo, triângulo) em várias posições | 5 | `shape-silhouette` |
| EF02MA16 | Medir comprimento (unidades não padronizadas, m, cm, mm) | 6 | `ruler-measure` |
| EF02MA17 | Capacidade e massa (L, mL, g, kg) | 6 | `mass-capacity` |
| EF02MA18 | Intervalos entre datas no calendário | 7 | `hatch-calendar` |
| EF02MA19 | Duração com relógio digital (início e fim) | 7 | `digital-clock` |
| EF02MA20 | Equivalência de moedas e cédulas do Real | 6 | `market-pay` |
| EF02MA21 | Classificar eventos: impossível, pouco provável, muito provável | 8 | `chance-jar` |
| EF02MA22 | Ler tabelas de dupla entrada e gráficos de colunas/barras | 8 | `bar-chart`, `two-way-table` |
| EF02MA23 | Pesquisa com até 30 elementos: organizar em lista, tabela, gráfico | 8 | `bar-chart` (modo construir) |
| (todas) | Análise do erro e explicação | todos | `tico-mistake` |

\* `flash-facts` (desafio relâmpago) só pode ser usado em habilidade **já dominada** e só quando os responsáveis ativarem a opção.

## 2. Níveis de dificuldade (trajetórias)

Toda mecânica define **5 níveis** como intervalos de parâmetros. O nível 1 tem sempre manipulável aberto. No nível 5 o
manipulável vira dica. Exemplos das trajetórias principais:

### Números (EF02MA01/04)
**N1** Até 99, sem zero intermediário · **N2** Até 99 com dezenas exatas (40, 70) · **N3** Até 999 sem zero ·
**N4** Até 999 **com zero** (305, 470) · **N5** Decomposição não canônica (2 centenas + 14 dezenas + 3 unidades = 343)

### Adição e subtração (EF02MA05/06)
**N1** Fatos até 10 · **N2** Até 20 (completar 10: 8+5 = 8+2+3) · **N3** Até 99 **sem** reagrupar ·
**N4** Até 99 **com** reagrupar · **N5** Até 999, parcela desconhecida (a + ? = b) e problemas de 2 passos

### Significados nos problemas (EF02MA06)
Os significados da BNCC se agrupam nos **três esquemas** de problema do WWC 2021 (rec. 5). Ela aprende a reconhecer o
esquema, e não palavras-chave.

| Esquema | Significados BNCC | Modelo de barras |
|---|---|---|
| **Total** (parte + parte = todo) | juntar, separar | duas barras lado a lado sob uma barra do todo |
| **Mudança** (início ± mudança = fim) | acrescentar, retirar | barra inicial, com um pedaço que entra ou sai |
| **Comparação** (maior − menor = diferença) | quantos a mais, quantos a menos | duas barras, uma sobre a outra, com a diferença destacada |

Progressão: total e mudança com o resultado desconhecido → comparação → parte, início ou mudança desconhecidos →
dois passos. Em cada esquema ela também **elabora** problemas (`pose-for-tico`).

### Multiplicação (EF02MA07/08)
**N1** Grupos de 2 com até 5 grupos, montando visualmente · **N2** ×2 e ×5 · **N3** ×3 e ×4 ·
**N4** Dobro e metade até 20 · **N5** Triplo e terça parte; problemas mistos

### Sequências (EF02MA09–11)
**N1** +1/−1 · **N2** +2, +5, +10 · **N3** Decrescentes · **N4** Começando de número qualquer (37, 47, 57…) ·
**N5** Recursivas simples (1, 2, 4, 8) e padrões ABC/ABB

### Tempo (EF02MA18/19)
**N1** Dias da semana (ontem/amanhã) · **N2** Contar dias no mesmo mês · **N3** Atravessar o fim do mês ·
**N4** Relógio digital: hora cheia + duração · **N5** Minutos de 5 em 5, atravessando a hora

### Dinheiro (EF02MA20)
**N1** Reconhecer moedas e cédulas · **N2** Pagar valor inteiro exato · **N3** Equivalências (2 de R$ 1 = 1 de R$ 2) ·
**N4** Pagar valores com centavos (R$ 7,50) · **N5** Calcular o troco

## 3. Erros comuns (biblioteca de diagnóstico)

Cada mecânica implementa `diagnose(instance, answer) → misconceptionId | undefined`. Cada erro comum tem uma fala de
feedback e uma dica específica em `content/misconceptions.json`.

| id | Habilidade | Padrão da resposta | Feedback / dica |
|---|---|---|---|
| `pv-concat` | Valor posicional | 300+40+5 → 300405 | Montar com blocos: placas, barras e cubos |
| `pv-reversal` | Valor posicional | 34 ↔ 43 | Rodas do cadeado coloridas C/D/U |
| `pv-zero-drop` | Valor posicional | 305 → 35 | "E as dezenas? Quantas barras tem? Zero!" |
| `cmp-digit-count` | Comparação | 99 > 100 "porque 9 > 1" | Comparar primeiro quantos algarismos tem |
| `add-no-regroup` | Adição | 34+28 → 512 ou 52 | Trocar 10 cubinhos por 1 barra |
| `count-on-off-by-one` | Fatos | 8+3 → 10 (contou o 8) | Saltos na reta: conte os pulos, não as pedras |
| `sub-smaller-from-larger` | Subtração | 52−28 → 36 | Desagrupar uma barra em 10 cubinhos |
| `mult-as-add` | Multiplicação | 3×4 → 7 | Montar os 3 ninhos com 4 ovos |
| `money-count-items` | Dinheiro | Contar a quantidade de moedas em vez do valor | Ler o valor escrito em cada moeda |
| `clock-hm-swap` | Tempo | 7:50 lido como 5:07 | Rótulos "horas" e "minutos" sobre o visor |
| `ruler-not-zero` | Medida | Medir começando do 1 | Alinhar no 0 (ímã na régua) |
| `shape-orientation` | Formas | Não reconhecer o quadrado girado | Girar a peça para mostrar que é igual |
| `chart-misread` | Gráficos | Ler a altura errada da coluna | Linha-guia horizontal até o eixo |

A lista cresce com os playtests. Cada erro novo observado vira uma entrada nesta tabela e no JSON.
