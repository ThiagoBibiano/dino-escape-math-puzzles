# Assets — arte, som, fontes e narração

**Política de licença:** preferir **CC0**. Aceitar CC-BY (com crédito) e OFL (fontes). **Não usar** CC-NC, nem
material de jogos, filmes ou marcas existentes, nem imagens de procedência desconhecida. Todo arquivo em
`public/assets/` tem uma linha em `public/assets/CREDITOS.md`, e o `validate:content` falha se faltar.

```md
| arquivo | autor/fonte | licença | url | alterações |
|---|---|---|---|---|
```

## 1. Fontes

| Uso | Fonte | Licença | Motivo |
|---|---|---|---|
| Texto e números | **Andika** (SIL) | OFL | Feita para quem está aprendendo a ler; "a" e "g" simples; 1/l/I bem diferentes |
| Alternativa | **Atkinson Hyperlegible** | OFL | Alta legibilidade, distingue bem caracteres parecidos |
| Títulos | **Baloo 2** | OFL | Arredondada e amigável (usar com moderação) |

Hospedar as fontes localmente (para funcionar offline). Texto de instrução com no mínimo 24 px; números de enigma com 40 px ou mais.

## 2. Arte

| Tipo | Fonte recomendada | Observação |
|---|---|---|
| **Manipuláveis** (blocos, reta, relógio, régua, gráficos, grade) | **Desenhados em código (SVG)** | Precisão matemática, tamanho dinâmico e custo zero de assets |
| UI (botões, painéis, ícones) | **Kenney.nl** (UI Pack, Game Icons, Board Game Icons; CC0) + SVG próprio | Manter um único estilo |
| Cenários das salas | Ilustração própria (vetor plano) **ou** gerada por IA de imagem com um **guia de estilo fixo** (abaixo), revisada por um humano | 1 cenário por sala, em WebP com 1920 px de largura |
| Tico, Guardiã e filhotes | Mesmo processo, com **folha de personagem** (frente, lado e 4–6 expressões) | Expressões: feliz, pensando, surpreso, comemorando, sonolento, "ops" |
| Emojis e ícones extras | **OpenMoji** (CC BY-SA 4.0) | Exige atribuição e compartilhamento pela mesma licença |
| Dinheiro (Real) | **Ilustração estilizada** com valor, cor dominante e animal da cédula, sem reproduzir a cédula de verdade | Evita problema legal e mantém a semelhança para aprender |

**Guia de estilo (para manter consistência entre pessoas e IAs):**
`ilustração vetorial plana para crianças, formas arredondadas, contorno marrom-escuro de 3px, paleta quente e calma
(areia, verde-musgo, terracota, azul-petróleo), sombras suaves em blocos, sem texto, fundo pouco detalhado,
objetos interativos com cores mais saturadas`.
Guarde o prompt exato e a semente/ferramenta de cada imagem gerada no `CREDITOS.md`.

**Paleta e acessibilidade:** a informação nunca depende só da cor. Rodas C/D/U têm cor **e** letra; categorias têm
cor **e** ícone. Contraste mínimo de 4,5:1 para texto. Teste com simulador de daltonismo.

## 3. Som

| Tipo | Fonte | Licença |
|---|---|---|
| Efeitos de UI (toque, encaixe, cadeado, chave) | **Kenney** (Interface Sounds, UI Audio, Impact Sounds) | CC0 |
| Efeitos de ambiente e bichos | **Freesound.org**, **somente com filtro CC0** | CC0 |
| Música ambiente | **OpenGameArt** (filtro CC0) ou Kevin MacLeod / incompetech (CC-BY, com crédito) | CC0 / CC-BY |

Diretrizes: música **sem letra**, andamento lento, loop longo (mais de 60 s), volume padrão em 30% e fácil de desligar.
Para efeitos: acerto = som "redondo" e ascendente; erro = som neutro e suave ("bloop"), **nunca uma buzina**.
Formato Ogg Opus (toca no Chrome do Android e nos navegadores do notebook), com volume normalizado.

## 4. Narração (voz)

**MVP: voz feminina gerada com o [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), voz `pf_dora`** (pt-BR,
pesos com licença Apache-2.0; confirme no model card oficial ao registrar no `CREDITOS.md`). Funciona 100% offline,
no próprio notebook. O pipeline está em ARQUITETURA §8.

| Opção avaliada | Situação |
|---|---|
| **Kokoro `pf_dora`** | ✅ Escolhida: feminina, pt-BR, licença aberta, roda local, boa naturalidade para o tamanho |
| Piper | ❌ As vozes pt-BR oficiais (`faber`, `edresson`) não incluem uma voz feminina |
| Web Speech API | Só como último recurso: a voz muda conforme o aparelho e, no Linux, costuma ser robótica ou exigir internet |
| Vozes de nuvem (Google, Azure) | ❌ Exigem conta e enviam o texto para fora; desnecessário |

**Preparação no notebook (Linux), uma vez só:**

```bash
sudo apt install espeak-ng ffmpeg          # o Kokoro usa o espeak-ng para fonemas em português
python3 -m venv .venv && .venv/bin/pip install kokoro soundfile
```

Uso no script: `KPipeline(lang_code="p")` (português do Brasil) com `voice="pf_dora"`. O áudio sai em 24 kHz.

**Controle de qualidade da pronúncia:** o português é uma língua menos treinada no Kokoro do que o inglês. Ouça as falas
de cada sala antes do playtest. Quando uma palavra sair errada, registre uma grafia fonética em
`content/lines/pronuncia.json` (por exemplo `"Tico": "Tíco"`). O `manifest.ts` aplica essas grafias só no texto que vai
para a voz; o texto exibido na tela não muda.

**Depois do MVP: voz da família.** Grave as falas principais com o celular num cômodo silencioso, guiando-se pelo
`lines/pt-BR.json`. Salve com o mesmo `id` em `public/assets/audio/vo-family/`. Cada fala gravada substitui a gerada
automaticamente; o que ainda não foi gravado continua com a voz do Kokoro.

Cada fala tem um `id` estável. Se o texto mudar, o hash muda e só aquela fala é gerada de novo.
