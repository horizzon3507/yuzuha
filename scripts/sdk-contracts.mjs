// Check every published ESM subpath, including erased types and overloads.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import ts from 'typescript';
import { SDK_PACKAGES, ROOT } from './parity-matrix.mjs';

function declarations(root, checkMirrors) {
  const paths = new Map();
  for (const { name } of SDK_PACKAGES) {
    const dir = join(root, 'node_modules', name);
    const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
    for (const [subpath, target] of Object.entries(pkg.exports)) {
      if (!target.import) continue;
      const key = name + subpath.slice(1);
      const relative = key.replace(/^@fluxerjs\/(?:core\b)?/, '').replace(/^\//, '');
      const mirror = join(root, 'src', relative ? 'sdk/' + relative + '.ts' : 'sdk.ts');
      paths.set(key, [join(dir, target.types), ...(checkMirrors ? [mirror] : [])]);
    }
  }
  const program = ts.createProgram([...paths.values()].flat(), { noEmit: true, skipLibCheck: true,
    module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNext, target: ts.ScriptTarget.ES2022 });
  const checker = program.getTypeChecker();
  const exported = path => {
    const file = program.getSourceFile(path);
    assert.ok(file, path);
    const symbol = checker.getSymbolAtLocation(file);
    assert.ok(symbol, path);
    return new Map(checker.getExportsOfModule(symbol).map(s => [s.name,
      s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s]));
  };
  const printer = ts.createPrinter({ removeComments: true });
  const items = new Map();
  for (const [key, [upstream, mirror]] of paths) {
    const originals = exported(upstream);
    if (mirror) {
      const copies = exported(mirror);
      assert.deepEqual([...copies.keys()].sort(), [...originals.keys()].sort(), key);
      for (const [name, symbol] of originals) assert.equal(copies.get(name) === symbol, true, key + '#' + name);
    }
    for (const [name, symbol] of originals) {
      const declarations = (symbol.declarations ?? []).map(d => printer.printNode(ts.EmitHint.Unspecified, d, d.getSourceFile()));
      items.set(key + '#' + name, declarations.join('\n'));
    }
  }
  return { paths: paths.size, items };
}

const { paths, items } = declarations(ROOT, true);
if (process.argv[2]) {
  const previous = declarations(resolve(process.argv[2]), false).items;
  const added = [...items.keys()].filter(key => !previous.has(key));
  const removed = [...previous.keys()].filter(key => !items.has(key));
  const changed = [...items.keys()].filter(key => previous.has(key) && previous.get(key) !== items.get(key));
  console.log(JSON.stringify({ paths, exports: items.size, added, removed, changed }, null, 2));
} else console.log('Fluxer.js:', paths, 'subpaths,', items.size, 'exports com identidade verificada.');
