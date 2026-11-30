# Website do Yuzuha

Site estático da biblioteca, preparado para GitHub Pages e `yuzuha.js.org`.
A logo, a paisagem e os tokens visuais ficam em `assets/` e `BRAND.md`.

## Gerar

```sh
npm run website:build
```

O comando cria `website/dist`, substituindo versão, ano e SHA do commit no HTML.
Também renderiza os Markdowns de `docs/` como páginas estáticas navegáveis em
`docs/`, reescrevendo links internos para HTML e apontando arquivos fora de
`docs/` para o repositório. A referência usa `editors/vscode/functions.json`
para gerar uma página individual por função, agrupada por categoria, e integra
`CHANGELOG.md`/`VERSIONING.md` ao histórico. Não há dependências extras de website.

## Publicar

O workflow `.github/workflows/website.yml` gera o artefato em pull requests e
publica no GitHub Pages quando `main` recebe mudanças em `website/`.

Para ativar:

1. Em **Settings → Pages**, selecione **GitHub Actions** como source.
2. Faça merge da mudança em `main` ou rode o workflow manualmente.
3. Confirme que `website/CNAME` contém `yuzuha.js.org`.
4. Abra o pedido no repositório `js-org/js.org` adicionando `yuzuha` em
   `cnames_active.js`, apontando para `horizzon3507.github.io/yuzuha`.

O conteúdo é estático e substantivo, sem backend, redirects automáticos ou
serviço externo obrigatório, conforme as regras do js.org.
