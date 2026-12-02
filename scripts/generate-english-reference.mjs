import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const metadata = JSON.parse(await readFile(join(root, 'editors/vscode/functions.json'), 'utf8'));

async function readJsonDirectory(directory) {
  const result = {};
  if (!existsSync(directory)) return result;
  for (const file of (await readdir(directory)).filter(name => name.endsWith('.json')).sort()) {
    Object.assign(result, JSON.parse(await readFile(join(directory, file), 'utf8')));
  }
  return result;
}

const functionOverrides = await readJsonDirectory(join(root, 'website/i18n/en-functions'));
const parityNotes = await readJsonDirectory(join(root, 'website/i18n/en-parity-notes'));

function cell(value) {
  return String(value ?? '').replaceAll('|', '\\|');
}

function localizedFunction(fn) {
  const override = functionOverrides[fn.name] ?? {};
  return {
    ...fn,
    usage: override.usage ?? fn.usage,
    description: override.description ?? fn.description,
  };
}

const categories = [...new Set(metadata.map(fn => fn.category))].sort();
const reference = ['# Function reference', '',
  'Function mode is optional and is imported from `yuzuha/functions`.',
  `This reference is generated from the executable registry and covers **${metadata.length} functions**. Run \`npm run docs:generate\` to update it.`,
  '',
  'Aliases do not count as additional functions. See the [language guide](LANGUAGE.md) for indexes and semantics.',
];
for (const category of categories) {
  reference.push('', `## ${category}`, '', '| Function | Description | Aliases |', '|---|---|---|');
  for (const source of metadata.filter(fn => fn.category === category).sort((a, b) => a.name.localeCompare(b.name))) {
    const fn = localizedFunction(source);
    const aliases = (fn.aliases ?? []).map(alias => `\`$${alias}\``).join(', ');
    reference.push(`| \`${cell(fn.usage)}\` | ${cell(fn.description)} | ${aliases} |`);
  }
}
reference.push('');
const referencePath = join(root, 'docs/en/functions/FUNCTIONS.md');
await mkdir(dirname(referencePath), { recursive: true });
await writeFile(referencePath, reference.join('\n'));

const parityPath = join(root, 'docs/en/PARITY-MATRIX.md');
if (existsSync(join(root, 'docs/PARITY-MATRIX.md'))) {
  await mkdir(dirname(parityPath), { recursive: true });
  let matrix = await readFile(join(root, 'docs/PARITY-MATRIX.md'), 'utf8');
  const staticTranslations = new Map([
    ['# Matriz automática de paridade', '# Automated parity matrix'],
    ['Esta matriz é gerada de declarações instaladas e de `scripts/parity/*.jsonl`. Execute `npm run docs:generate` para atualizá-la; não edite o resultado à mão.', 'This matrix is generated from installed declarations and `scripts/parity/*.jsonl`. Run `npm run docs:generate` to update it; do not edit the result by hand.'],
    ['## Contrato semântico do function mode', '## Function-mode semantic contract'],
    ['Paridade significa que toda operação segura do SDK pode ser alcançada por scripts, com exclusões justificadas. A cobertura não é inferida por nomes usados no código nativo. Cada ID inclui pacote, export e membro ou evento.', 'Parity means every safe SDK operation can be reached by scripts, with documented exclusions. Coverage is not inferred from names used in native code. Each ID includes package, export and member or event.'],
    ['**function**: operação alcançada pelas funções listadas.', '**function**: operation reached by the listed functions.'],
    ['**equivalent**: comportamento equivalente por composição de funções existentes, descrito na justificativa.', '**equivalent**: equivalent behavior through composition of existing functions, described in the justification.'],
    ['**excluded**: fora da linguagem por segurança ou por não representar operação; categoria e motivo visíveis.', '**excluded**: outside the language for safety or because it does not represent an operation; category and reason are visible.'],
    ['**pending**: operação segura reservada à área indicada; permitida durante desenvolvimento, não no gate de release.', '**pending**: safe operation reserved for the indicated area; allowed during development, not in the release gate.'],
    ['Inventário: todos os exports (inclusive tipos), membros próprios não privados de classes, construtores e eventos dos contratos exportados *Events. Membros herdados aparecem no export de origem. Enums/constantes de runtime precisam de classificação operacional; interfaces e aliases são data-only. APIs novas exigem revisão explícita.', 'Inventory: all exports (including types), non-private own class members, constructors and events of exported *Events contracts. Inherited members appear in the originating export. Runtime enums/constants require operational classification; interfaces and aliases are data-only. New APIs require explicit review.'],
    ['| Status | Itens |', '| Status | Items |'],
    ['## Pendências por área', '## Pending items by area'],
    ['| Área | Itens pending |', '| Area | Pending items |'],
    ['| ID | Tipo | Status | Funções / exclusão | Justificativa |', '| ID | Type | Status | Functions / exclusion | Justification |'],
    ['Denominador = function + equivalent + pending; excluded não entra. Cada linha é uma unidade, inclusive reexports em pacotes distintos; não é uma medição de testes ou completude de parâmetros.', 'Denominator = function + equivalent + pending; excluded is not counted. Each row is one unit, including re-exports in different packages; this is not a measurement of tests or parameter completeness.'],
    ['Pacotes:', 'Packages:'],
  ]);
  for (const [pt, en] of staticTranslations) matrix = matrix.replaceAll(pt, en);
  let replaced = 0;
  for (const [pt, en] of Object.entries(parityNotes).sort((a, b) => b[0].length - a[0].length)) {
    if (matrix.includes(pt)) {
      matrix = matrix.replaceAll(pt, en);
      replaced += 1;
    }
  }
  await writeFile(parityPath, matrix);
  console.log(`Referência inglesa gerada: ${metadata.length} funções; ${Object.keys(functionOverrides).length} overrides; ${replaced}/${Object.keys(parityNotes).length} notas de paridade aplicadas.`);
} else {
  console.log(`Referência inglesa gerada: ${metadata.length} funções; ${Object.keys(functionOverrides).length} overrides.`);
}
