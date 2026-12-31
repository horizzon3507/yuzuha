import { ScriptError, YuzuhaError } from '../../errors.js';
import type { CallNode, Node, Program } from './ast.js';
import type { FunctionDefinition } from './types.js';

export class FunctionRegistry {
  private shared = false;
  private entries = new Map<string, FunctionDefinition>();
  private resolved = new WeakMap<CallNode, { name: string; count: number; fn: FunctionDefinition }>();

  fork(): FunctionRegistry {
    const next = new FunctionRegistry();
    next.entries = this.entries;
    this.shared = next.shared = true;
    return next;
  }

  private writable(): Map<string, FunctionDefinition> {
    if (this.shared) {
      this.entries = new Map(this.entries);
      this.shared = false;
    }
    return this.entries;
  }

  register(definition: FunctionDefinition): void {
    const names = [definition.name, ...(definition.aliases ?? [])];
    if (!Number.isSafeInteger(definition.minArgs) || !Number.isSafeInteger(definition.maxArgs)
      || definition.minArgs < 0 || definition.maxArgs < definition.minArgs) {
      throw new YuzuhaError('FUNCTION', 'Aridade inválida.');
    }
    if (typeof definition.execute !== 'function') throw new YuzuhaError('FUNCTION', 'Função precisa de execute.');
    const normalized = names.map(name => name.replace(/^\$/, '').toLowerCase());
    if (new Set(normalized).size !== normalized.length) throw new YuzuhaError('FUNCTION', 'Alias duplicado.');
    for (const name of normalized) {
      if (!/^[a-z_][a-z_0-9]*$/.test(name) || this.entries.has(name)) {
        throw new YuzuhaError('FUNCTION', `Função inválida ou duplicada: $${name}.`);
      }
    }
    const fn = Object.freeze({ ...definition, aliases: definition.aliases ? [...definition.aliases] : undefined });
    if (fn.aliases) Object.freeze(fn.aliases);
    const entries = this.writable();
    for (const name of normalized) entries.set(name, fn);
  }

  registerAll(definitions: FunctionDefinition[]): void {
    if (!definitions.length) return;
    const staged = this.fork();
    for (const definition of definitions) staged.register(definition);
    this.entries = staged.entries;
    this.shared = false;
  }

  unregisterAll(names: readonly string[]): void {
    const removed = new Set<FunctionDefinition>();
    for (const name of names) {
      const fn = this.entries.get(name.replace(/^\$/, '').toLowerCase());
      if (fn) removed.add(fn);
    }
    if (!removed.size) return;
    const entries = this.writable();
    for (const [key, fn] of entries) if (removed.has(fn)) entries.delete(key);
    this.resolved = new WeakMap();
  }

  functions(): FunctionDefinition[] { return [...new Set(this.entries.values())]; }

  resolve(node: CallNode, program: Program, cache = true): FunctionDefinition {
    const cached = cache ? this.resolved.get(node) : undefined;
    if (cached?.name === node.name && cached.count === node.args.length) return cached.fn;
    const fn = this.entries.get(node.name.toLowerCase());
    if (!fn) throw new ScriptError('UNKNOWN_FUNCTION', `Função desconhecida: $${node.name}.`, program.source, node.offset, program.file);
    if (node.args.length < fn.minArgs || node.args.length > fn.maxArgs) {
      throw new ScriptError('ARITY', `Uso: ${fn.usage}`, program.source, node.offset, program.file);
    }
    if (cache) this.resolved.set(node, { name: node.name, count: node.args.length, fn });
    return fn;
  }

  validate(program: Program): void {
    const visit = (nodes: Node[]) => {
      for (const node of nodes) {
        if (node.kind !== 'call') continue;
        this.resolve(node, program, false);
        node.args.forEach(visit);
      }
    };
    visit(program.nodes);
  }
}
