# Editor and local diagnostics

The VS Code extension from 0.1.5 provides completion with argument snippets,
hover information, signature help with active argument tracking, and live
diagnostics. It recognizes `.yz`/`.yuzuha` files and JS/TS strings, including
JSX/TSX. Metadata comes from the same registry used by the runtime and the
[function reference](functions/FUNCTIONS.md).

## Using the extension

From the library checkout:

```sh
npm run package:editor
code --install-extension artifacts/yuzuha-language-0.1.5.vsix
```

The first command uses `@vscode/vsce` through npm to package the extension
locally. It does not publish to the Marketplace. You install the extension
yourself. The VSIX includes the helpers and catalog and does not require a
global Yuzuha installation.

To try the directory shipped with the npm package without installing the extension:

```sh
code --extensionDevelopmentPath="$(npx yuzuha editor)" .
```

Type `$` or press `Ctrl+Space` for completion. `Ctrl+Shift+Space` opens
parameter help. Active argument tracking handles nested calls, escaped
separators, and literal JSON arrays. In JS/TS, use `String.raw` when you need
to preserve script escapes.

The editor flags unclosed brackets, unknown functions, and invalid argument
counts. It updates the Problems panel as you open or edit files and clears
diagnostics when you fix the problem or close the document. For incomplete
calls, it flags the missing closing bracket without reporting spurious arity errors.

In JS/TS, the analysis is lexical: it reads strings, decodes escapes, and
preserves positions in the original document. `String.raw` preserves script
escapes. Comments, regular expressions, and native code are not analyzed.
Templates with `${expression}` offer suggestions in static segments but do not
get script diagnostics, because interpolation can change the syntax.
Use static strings or `yuzuha check` to validate the final script. Disable
diagnostics per workspace with `"yuzuha.diagnostics.enabled": false`.

The editor does not run callbacks or connect to Fluxer. `yuzuha check` still
validates the commands and plugins loaded by the project. There is no LSP server.

## Plugin functions

Add workspace-relative paths to `.vscode/settings.json`:

```json
{
  "yuzuha.functionCatalogs": ["tooling/minhas-funcoes.json"]
}
```

Each file contains only JSON metadata:

```json
{
  "version": 1,
  "functions": [{
    "name": "saudar",
    "aliases": ["ola"],
    "usage": "$saudar[nome;saudação?]",
    "description": "Cumprimenta um membro.",
    "category": "meu-plugin",
    "minArgs": 1,
    "maxArgs": 2
  }]
}
```

Completion, hover, signature help, and diagnostics use the catalog for the
corresponding workspace. The extension reloads the JSON when files change,
are created, or are removed. Invalid JSON, invalid arity, or duplicate names
or aliases produce a catalog diagnostic and leave the last valid catalog in
place. Removing a path from the settings removes its functions from the
editor. An older reload cannot overwrite newer settings.

Files are limited to 2 MB, 5000 functions, and 100 aliases per function.
Names must match `[A-Za-z_][A-Za-z_0-9]*` and be at most 64 characters long;
arity must be from 0 to 1000. Paths must stay within the workspace. Unknown
fields, including `execute`, are rejected. The extension does not import
the bot configuration or discover plugins by running JS/TS. The catalog must
match what the plugin actually registers.

## Helpers for other editors

```ts
import { complete, hoverAt, signatureAt, documentDiagnostics,
  parseFunctionCatalog, mergeFunctionCatalogs } from 'yuzuha/tooling';
import { Runtime, registerBuiltins } from 'yuzuha/functions';

const metadata = registerBuiltins(new Runtime()).functions();
const source = '$math[1;+;';
const signature = signatureAt(source, source.length, metadata);
const suggestions = complete('$rep', 4, metadata);
const diagnostics = documentDiagnostics('$reply[', 'yuzuha', metadata);
const custom = parseFunctionCatalog('{"version":1,"functions":[]}');
const allMetadata = mergeFunctionCatalogs(metadata, custom);
```

Offsets are UTF-16 indices, as in the VS Code text APIs. Each diagnostic has
`code`, `message`, `severity`, `start`, `end`, and `range` with
`{ offset, line, column }` positions. Lines and columns start at 1, and
`end` is exclusive. `diagnose` analyzes a script; `documentDiagnostics` maps
embedded scripts back to the original document. Analysis is limited to 100000
characters, 64 levels, and 100 diagnostics per script.

`scriptRegions` returns string regions; `scriptRegion` finds the region at
the cursor and its decoded offset. Use `documentOffset(region, offset)` to
map a completion or hover result back to the original JS/TS document.
`hoverAt` resolves names and aliases. The helpers look up metadata and never
run callbacks. `parseFunctionCatalog` validates and copies JSON metadata;
`mergeFunctionCatalogs` copies catalogs and rejects case-insensitive collisions.

## Doctor

```sh
npx yuzuha doctor ./yuzuha.config.ts
npx yuzuha doctor ./yuzuha.config.ts --json
```

The doctor checks Node, the pinned SDK, the configuration and commands,
declared permission names, token presence, and read/write access to the
store path or an existing ancestor directory. It does not create directories
or open the database for writing. A missing token produces a warning;
configuration, SDK, or declared permission failures return exit code `1`.

The token never appears in the report. The doctor reads `.env` as data without
setting process environment variables. It does not call `login`, check remote
permissions, or perform real actions. Like `check`, it imports trusted JS/TS
configuration and plugins. Those modules' initialization code runs as user code.

Run `npm run docs:generate` after changing metadata. `npm run check` checks the
reference and generated catalog, and checks the extension's types against the VS Code API.

## Using the same catalog in the editor and CLI

```sh
yuzuha functions --catalog --config ./yuzuha.config.ts --plugins-only > tooling/plugins.json
yuzuha lint ./commands --catalog tooling/plugins.json --json
```

Set `"yuzuha.functionCatalogs": ["tooling/plugins.json"]` to share the same
metadata. `--plugins-only` avoids duplicating built-ins already known to the
editor and linter. The export imports only the explicitly specified trusted
configuration and setup, without loading the commands directory. Lint reads
files as text and does not import the configuration. The format and limits
are the same as for manually added catalogs. See the [CLI reference](CLI.md)
for the JSON scenario runner and the diagnostic format used in CI.
