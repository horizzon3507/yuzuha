import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const root = dirname(fileURLToPath(import.meta.url));
const repo = dirname(root);
const dist = join(root, 'dist');

async function git(args) {
  try {
    const { stdout } = await execFileAsync('git', ['-C', repo, ...args]);
    return stdout.trim();
  } catch {
    return '';
  }
}

const packageJson = JSON.parse(await readFile(join(repo, 'package.json'), 'utf8'));
const version = packageJson.version;
const sha = await git(['rev-parse', '--short=7', 'HEAD']) || 'local';
const fullSha = await git(['rev-parse', 'HEAD']) || sha;
const commitUrl = fullSha === 'local'
  ? 'https://github.com/horizzon3507/yuzuha'
  : `https://github.com/horizzon3507/yuzuha/commit/${fullSha}`;

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });

const replacements = new Map([
  ['{{VERSION}}', version],
  ['{{COMMIT_SHA}}', sha],
  ['{{COMMIT_URL}}', commitUrl],
  ['{{YEAR}}', String(new Date().getFullYear())],
]);

let html = await readFile(join(root, 'index.html'), 'utf8');
for (const [token, value] of replacements) html = html.replaceAll(token, value);

if (html.includes('{{')) throw new Error('Placeholder sem substituição no HTML do website.');

await writeFile(join(dist, 'index.html'), html);
for (const file of ['styles.css', 'script.js', 'CNAME', '.nojekyll']) {
  await cp(join(root, file), join(dist, file));
}
await cp(join(root, 'assets'), join(dist, 'assets'), { recursive: true });

console.log(`website/dist gerado para v${version} (${sha})`);
