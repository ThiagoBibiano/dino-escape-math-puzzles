# Créditos dos assets

Todo arquivo em `public/assets/` precisa de uma linha nesta tabela, e o `npm run validate:content` falha se faltar
(política de licenças em [docs/ASSETS.md](../../docs/ASSETS.md)). O caminho é relativo a `public/assets/`. Uma linha
terminada em `/**` cobre a pasta inteira (por exemplo `audio/vo/**`).

| arquivo | autor/fonte | licença | url | alterações |
|---|---|---|---|---|
| `fonts/andika/**` | SIL International, via `@fontsource/andika` 5.3.0 | OFL-1.1 | https://software.sil.org/andika/ | só o subconjunto latin (woff2) do Fontsource; licença em `OFL.txt` |
