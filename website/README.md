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

Publicação atual:

1. **Settings → Pages** usa **GitHub Actions** como source.
2. `website/CNAME` contém `yuzuha.js.org`.
3. O subdomínio `yuzuha.js.org` está registrado no repositório `js-org/js.org`,
   apontando para `horizzon3507.github.io/yuzuha`.
4. O site público fica em <https://yuzuha.js.org/>.

O conteúdo é estático e substantivo, sem backend, redirects automáticos ou
serviço externo obrigatório, conforme as regras do js.org.
