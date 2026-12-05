# GDD — Documento de Game Design

## 1. Visão

> **"A matemática é a chave."** Um escape room acolhedor, em que cada cadeado é um problema do 2º ano. A jogadora
> resgata filhotes de dinossauros brasileiros e cuida deles. Cada visita dura entre 15 e 20 minutos e termina num
> ponto natural de parada.

| | |
|---|---|
| Público | 1 jogadora de 7–8 anos (2º ano EF), com indícios de TDAH; leitura ainda em desenvolvimento |
| Plataforma | Web (PWA): **Android** (Chrome) e **notebook** (Chrome, Edge ou Firefox), sempre na horizontal. Toque, mouse e teclado. Funciona offline |
| Gênero | Point-and-click escape room + puzzle educativo + cuidado/coleção leve |
| Tom | Curioso, acolhedor e engraçado. **Nunca assustador** (nada de vilão, perseguição ou "game over") |
| Pilares | ① A conta **é** a fechadura · ② Errar é pista · ③ Sessões curtas e completas · ④ Ela manda (escolhas reais) |

**Por que escape room?** O gênero já traz, de forma natural, o que a pesquisa recomenda para a aprendizagem:
objetivo claro (abrir a porta), problema que se resolve aos poucos, retorno imediato (o cadeado abre) e a sensação de
"aha!". A matemática fica **integrada à mecânica**, e não colocada como uma prova antes da diversão. A integração
intrínseca é justamente o fator que mais aumenta tempo de jogo e aprendizagem (Habgood & Ainsworth, 2011).

## 2. História

Numa noite de tempestade, um raio atinge o **Relógio do Tempo** do Museu dos Dinossauros. As 8 engrenagens se soltam e
ovos de várias eras aparecem trancados em salas misteriosas. Os cadeados foram criados há muito tempo por um guardião
inventor que adorava enigmas.

A jogadora é a **nova Guardiã** (avatar personalizável, com o nome que ela escolher). O parceiro dela é o **Bob**, o
primeiro filhote que chocou. Ele é animado, carinhoso e **meio atrapalhado com números**: às vezes erra e pede ajuda.
Ensinar o Bob faz parte do jogo (efeito protegido, ver PEDAGOGIA §1).

- Cada **sala** aberta resgata um ovo, que choca no **Ninho**.
- Cada **mundo** concluído devolve uma **engrenagem** ao Relógio.
- Com as 8 engrenagens, o Relógio volta a funcionar e há uma festa final no museu, com todos os filhotes que ela salvou.

> O companheiro se chama **Bob**, e o nome é fixo para que a narração possa falar o nome dele. No primeiro uso, a
> jogadora escolhe o nome e a aparência da Guardiã. O nome dela aparece escrito na tela, mas a voz a chama de
> "Guardiã", porque falas geradas antes não conseguem dizer um nome escolhido na hora. Ter essas escolhas aumenta o
> vínculo com o jogo (Teoria da Autodeterminação).

## 3. Mundos (alas do museu)

A ordem segue a progressão curricular, mas os responsáveis podem destravar qualquer mundo para **acompanhar o que a
escola está ensinando na semana** (opção "Foco da semana").

| # | Mundo | Cenário | Foco BNCC | Engrenagem |
|---|---|---|---|---|
| 1 | **Ala dos Ossos** | Salão de esqueletos e cofres | Números até 1000, valor posicional, comparar, ordenar, estimar | Bronze |
| 2 | **Rio das Somas** | Margens com pontes e balanças | Adição e subtração, fatos básicos, problemas | Cobre |
| 3 | **Floresta dos Padrões** | Trilhas de pegadas e colares de sementes | Sequências repetitivas e recursivas | Esmeralda |
| 4 | **Ninhal dos Grupos** | Ninhos e ovos em fileiras | Multiplicação (×2 a ×5), dobro, metade, triplo, terça parte | Âmbar |
| 5 | **Caverna das Formas** | Cristais e passagens | Figuras planas e espaciais, localização e trajetos | Cristal |
| 6 | **Mercado do Vulcão** | Feira de frutas de dinossauro | Dinheiro (Real), comprimento, massa, capacidade | Rubi |
| 7 | **Torre do Relógio** | Engrenagens e calendários | Calendário, duração, relógio digital | Prata |
| 8 | **Observatório** | Telescópio e mapas do céu | Tabelas, gráficos, chances (provável e impossível) | Ouro |

Cada mundo tem **5 salas + 1 Sala do Guardião** (sala de revisão do mundo, tranquila e sem chefão).
Os mundos fazem **revisão em espiral**: salas de mundos posteriores incluem 1 enigma de habilidades anteriores
(prática intercalada).

### Dinossauros do Ninho (todos brasileiros)

Cada filhote resgatado traz um **card de fóssil** com um fato curto, narrado em voz. Isso também ajuda a leitura e
desperta o interesse por ciência. Candidatos: *Staurikosaurus*, *Buriolestes*, *Gnathovorax*, *Saturnalia*,
*Pampadromaeus*, *Irritator*, *Oxalaia*, *Pycnonemosaurus*, *Maxakalisaurus*, *Austroposeidon*, *Santanaraptor*,
*Uberabatitan*. **Os fatos precisam ser conferidos em fonte científica quando o conteúdo for produzido.**
Uma ideia extra para cards especiais: cientistas que estudaram fósseis, como Mary Anning (figura histórica),
como exemplo de mulheres na ciência.

## 4. Ciclo de jogo

```
 ┌─ Expedição do dia (15–20 min) ───────────────────────────────────────────────────────┐
 │ 1. Aquecimento (≈2 min): 3 desafios rápidos de habilidades que ela já domina          │
 │    → começa com acertos (revisão espaçada + confiança)                                 │
 │ 2. Mapa: ela ESCOLHE entre 2–3 portas sugeridas pelo motor adaptativo                  │
 │ 3. Sala de fuga (8–12 min):                                                            │
 │      explorar (5–7 objetos brilhando) → enigma → chave/peça → … → Porta Final          │
 │ 4. Resgate: o ovo choca (comemoração ≤ 3 s, pode pular)                                │
 │ 5. Pausa do T-Rex (2–3 min, opcional): pular numa reta numérica desenhada no chão      │
 │ 6. Ninho (2–3 min): alimentar e decorar com as sementes ganhas, ler o card do fóssil   │
 │ 7. Fim natural: "Os filhotes estão com sono…" → salva e encerra                        │
 └───────────────────────────────────────────────────────────────────────────────────────┘
```

**Micro-ciclo do enigma (1–3 min):** ouvir o desafio → manipular → confirmar → cadeado gira e abre (retorno em até 1 s)
→ chave voa para o inventário. Se errar, entra a escada de dicas (PEDAGOGIA §5).

**Sala típica:** 3 enigmas + Porta Final. A Porta Final é um enigma curto que **usa os resultados** dos 3 enigmas
(por exemplo: "ordene os números das 4 chaves para formar o código"). Ela fecha a sala com uma sensação de
conclusão, como num escape room de verdade.

## 5. Exploração (sem caça ao pixel)

- Cada sala tem uma tela única (sem rolagem) e de **5 a 7 objetos interativos** com brilho suave. O fundo é
  dessaturado e os objetos são saturados.
- Objetos de enfeite podem fazer uma reação engraçada ao toque (no máximo 1 s), mas **nunca escondem a pista principal** e **não aparecem na tela do enigma** (detalhes sedutores, PEDAGOGIA §1).
- O inventário fica sempre visível, com no máximo 4 itens por sala.
- O progresso da sala aparece no topo como cadeados: 🔒🔒🔒 → 🔓🔒🔒.

## 6. Recompensas (informativas, não controladoras)

| Recompensa | Quando | Por quê |
|---|---|---|
| Cadeado abrindo + chave | Cada enigma | Retorno imediato (importante para TDAH) |
| Ovo choca → filhote no Ninho | Cada sala | Vínculo, cuidado, sensação de concluir |
| Sementes 🌱 | Por enigma concluído, sempre a mesma quantidade (com ou sem dica) | Não premiar velocidade. **Nenhuma recompensa depende de errar** (PEDAGOGIA §1) |
| Comentário do Bob | Fim de cada sala | Elogio específico a **uma coisa concreta** que ela fez. É feedback de processo, sem item |
| Card de fóssil | Cada filhote | Curiosidade, leitura |
| Engrenagem | Cada mundo | Meta de longo prazo e história |

**Proibido:** caixas de recompensa aleatórias (loot box), ofensivas que se perdem ("você perdeu sua sequência!"),
ranking, moeda comprável, energia que acaba e impede de jogar, notificações que chamam de volta para o jogo.
A contagem de "dias de expedição" só aumenta, nunca zera.

## 7. Sessão e limites saudáveis

- Duração padrão de 15–20 min (configurável pelos responsáveis). No fim, o jogo **sugere** parar num ponto natural.
  Se os responsáveis configurarem, ele impõe a parada.
- Padrão de até 2 sessões por dia, com aviso para não jogar na hora antes de dormir. Isso segue a SBP (2024): 1 a 2 h
  de tela por dia **no total** para crianças de 6 a 10 anos, com supervisão.
- Salvamento automático a cada enigma. Ela pode sair a qualquer momento sem perder nada.
- Ao voltar, o jogo **retoma exatamente onde parou**, com um resumo de 1 frase ("Você estava abrindo o cofre!").
- O hiperfoco é bem-vindo, mas com pausas: depois de 2 salas seguidas, a Pausa do T-Rex é oferecida com mais destaque.

## 8. Área dos Responsáveis

Acesso protegido (segurar o botão por 3 s + pergunta simples de adulto).

- **Progresso por habilidade BNCC**, mostrado como um semáforo (aprendendo, praticando ou dominada).
- **Erros comuns observados** ("costuma não reagrupar na soma") e uma **atividade offline sugerida**
  (por exemplo: brincar de mercado com moedas de verdade).
- Indicadores de chute e de uso de dicas (só tendências, sem julgamento).
- Configurações: Foco da semana, duração da sessão, voz, modo calmo, desafio relâmpago opcional, mundos liberados.
- Exportar e importar o save (backup em JSON).
- **Modo Família:** desafios para fazer juntos ("conte as moedas do cofrinho com a Guardiã"). Interagir com
  matemática em casa, de forma leve, melhora o desempenho (Berkowitz et al., 2015), desde que o adulto evite
  transmitir ansiedade com matemática (Maloney et al., 2015).

## 9. Direção de arte e som (resumo; detalhes em ASSETS.md)

- Ilustração vetorial plana, cantos arredondados, paleta calma e quente. Os elementos interativos têm contraste alto.
- Fonte **Andika** (feita para quem está aprendendo a ler; tem "a" de um andar só). Números grandes.
- Música ambiente sem letra, com volume baixo e opção de desligar. **Desligada durante os enigmas.** Efeitos sonoros suaves e "redondos".
- Narração de todos os textos. No MVP, uma **voz feminina gerada** (Kokoro, voz `pf_dora`). Depois, um pacote de voz
  gravado pela família pode substituir as falas aos poucos, sem mudar código (ADR-009).
