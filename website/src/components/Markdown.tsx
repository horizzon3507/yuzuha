import { memo, useMemo, useState, type ReactNode } from 'react';
import { CopyIcon } from './CopyIcon';

type Block =
  | { type: 'heading'; level: number; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'code'; lang: string; content: string }
  | { type: 'bullets'; items: string[]; ordered: boolean }
  | { type: 'quote'; text: string }
  | { type: 'table'; rows: string[][] }
  | { type: 'hr' };

function splitTableRow(line: string) {
  const trimmed = line.trim();
  const body = trimmed.slice(1, trimmed.endsWith('|') ? -1 : undefined);
  const cells: string[] = [];
  let current = '';
  let escaped = false;
  for (const char of body) {
    if (escaped) {
      current += char;
      escaped = false;
    } else if (char === '\\') {
      escaped = true;
    } else if (char === '|') {
      cells.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  cells.push(current.trim());
  return cells;
}

function isTableDivider(line: string) {
  return /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?$/.test(line.trim());
}

function parseBlocks(markdown: string): Block[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: Block[] = [];
  let i = 0;

  const paragraph = (start: number) => {
    const parts: string[] = [];
    let j = start;
    while (j < lines.length) {
      const line = lines[j].trim();
      if (!line || line.startsWith('#') || line.startsWith('```') || line.startsWith('|') || /^[-*]\s+/.test(line) || /^\d+\.\s+/.test(line) || line.startsWith('>') || line === '---') break;
      if (/^<\/?details/.test(line)) {
        j++;
        continue;
      }
      const summary = line.match(/^<summary>(.*?)<\/summary>$/);
      parts.push(summary ? `**${summary[1]}**` : line.replace(/<[^>]+>/g, ''));
      j++;
    }
    return { text: parts.join(' '), next: j };
  };

  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line || /^<\/?details/.test(line)) {
      i++;
      continue;
    }

    if (line.startsWith('```')) {
      const lang = line.slice(3).trim() || 'text';
      const content: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        content.push(lines[i]);
        i++;
      }
      i++;
      blocks.push({ type: 'code', lang, content: content.join('\n') });
      continue;
    }

    const heading = line.match(/^(#{1,4})\s+(.+)$/);
    if (heading) {
      blocks.push({ type: 'heading', level: heading[1].length, text: heading[2] });
      i++;
      continue;
    }

    if (line === '---') {
      blocks.push({ type: 'hr' });
      i++;
      continue;
    }

    if (line.startsWith('|')) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        if (!isTableDivider(lines[i])) rows.push(splitTableRow(lines[i]));
        i++;
      }
      blocks.push({ type: 'table', rows });
      continue;
    }

    if (/^[-*]\s+/.test(line) || /^\d+\.\s+/.test(line)) {
      const ordered = /^\d+\.\s+/.test(line);
      const items: string[] = [];
      while (i < lines.length) {
        const itemLine = lines[i].trim();
        const match = ordered ? itemLine.match(/^\d+\.\s+(.+)/) : itemLine.match(/^[-*]\s+(.+)/);
        if (match) {
          items.push(match[1]);
        } else if (itemLine && /^\s/.test(lines[i]) && items.length) {
          items[items.length - 1] += ` ${itemLine}`;
        } else {
          break;
        }
        i++;
      }
      blocks.push({ type: 'bullets', items, ordered });
      continue;
    }

    if (line.startsWith('>')) {
      const parts: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        parts.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      blocks.push({ type: 'quote', text: parts.join(' ') });
      continue;
    }

    const result = paragraph(i);
    if (result.text) blocks.push({ type: 'paragraph', text: result.text });
    i = Math.max(result.next, i + 1);
  }
  return blocks;
}

export function Inline({ text }: { text: string }) {
  const nodes: ReactNode[] = [];
  const pattern = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  while ((match = pattern.exec(text))) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const token = match[0];
    if (token.startsWith('`')) {
      nodes.push(
        <code key={key++} className="rounded-[var(--radius-sm)] bg-[var(--surface-3)] px-1.5 py-0.5 font-mono-code text-[0.86em] text-[var(--ink)]">
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('**')) {
      nodes.push(<strong key={key++} className="font-semibold text-[var(--ink)]">{token.slice(2, -2)}</strong>);
    } else {
      const link = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (link && /^https?:\/\//.test(link[2])) {
        nodes.push(
          <a key={key++} href={link[2]} target="_blank" rel="noreferrer" className="text-[var(--accent)] underline decoration-[var(--accent-line)] underline-offset-3 hover:text-[var(--accent-soft)]">
            {link[1]}
          </a>
        );
      } else if (link) {
        nodes.push(
          <span key={key++} className="text-[var(--accent)] underline decoration-[var(--accent-line)] underline-offset-3">
            {link[1]}
          </span>
        );
      }
    }
    last = match.index + token.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return <>{nodes}</>;
}

function CodeBlock({ lang, content }: { lang: string; content: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(content).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1300);
    });
  };
  return (
    <div className="my-6 overflow-hidden rounded-[var(--radius-md)] border border-[var(--line)] bg-[var(--ground)]">
      <div className="flex h-12 items-center justify-between border-b border-[var(--line-soft)] bg-[var(--surface-1)] px-3.5 lg:h-10">
        <span className="font-mono-code text-xs text-[var(--accent)]">{lang}</span>
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? 'Código copiado' : 'Copiar código'}
          className={`grid h-11 w-11 place-items-center lg:h-7 lg:w-7 rounded-[var(--radius-sm)] transition-colors hover:bg-[var(--surface-3)] ${copied ? 'text-[var(--accent)]' : 'text-[var(--muted)] hover:text-[var(--ink)]'}`}
        >
          <CopyIcon copied={copied} />
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono-code text-[13px] leading-6 text-[var(--ink)]">
        <code>{content}</code>
      </pre>
    </div>
  );
}

function slugify(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export const Markdown = memo(function Markdown({ markdown, idPrefix = 'doc' }: { markdown: string; idPrefix?: string }) {
  const blocks = useMemo(() => parseBlocks(markdown), [markdown]);
  return (
    <div className="docs-markdown">
      {blocks.map((block, index) => {
        if (block.type === 'heading') {
          const id = `${idPrefix}-${slugify(block.text)}`;
          if (block.level <= 2) {
            return (
              <h2 key={index} id={id} className="mt-12 mb-4 scroll-mt-[calc(var(--header-offset)+1.5rem)] border-t border-[var(--line-soft)] pt-8 text-xl font-medium leading-snug tracking-[-0.015em] text-[var(--ink)]">
                <Inline text={block.text} />
              </h2>
            );
          }
          if (block.level === 3) {
            return (
              <h3 key={index} id={id} className="mt-8 mb-3 scroll-mt-[calc(var(--header-offset)+1.5rem)] text-base font-medium leading-snug text-[var(--ink)]">
                <Inline text={block.text} />
              </h3>
            );
          }
          return (
            <h4 key={index} id={id} className="mt-6 mb-2 scroll-mt-[calc(var(--header-offset)+1.5rem)] text-sm font-medium text-[var(--ink)]">
              <Inline text={block.text} />
            </h4>
          );
        }
        if (block.type === 'paragraph') {
          return <p key={index} className="my-4 text-[15px] leading-[1.7] text-[var(--muted)]"><Inline text={block.text} /></p>;
        }
        if (block.type === 'code') return <CodeBlock key={index} lang={block.lang} content={block.content} />;
        if (block.type === 'quote') {
          return (
            <blockquote key={index} className="my-5 rounded-r-[var(--radius-sm)] border-l-2 border-[var(--accent)] bg-[var(--accent-tint)] px-4 py-3 text-[15px] leading-relaxed text-[var(--muted)]">
              <Inline text={block.text} />
            </blockquote>
          );
        }
        if (block.type === 'hr') return <hr key={index} className="my-10 border-[var(--line)]" />;
        if (block.type === 'bullets') {
          const List = block.ordered ? 'ol' : 'ul';
          return (
            <List key={index} className={`my-5 space-y-2 pl-5 text-[15px] leading-[1.65] text-[var(--muted)] ${block.ordered ? 'list-decimal' : 'list-disc'} marker:text-[var(--accent)]`}>
              {block.items.map((item, itemIndex) => <li key={itemIndex}><Inline text={item} /></li>)}
            </List>
          );
        }
        if (block.type === 'table') {
          const [head, ...body] = block.rows;
          const columnCount = head?.length ?? 0;
          const compact = columnCount <= 3 && block.rows.every((row) => row.every((cell) => cell.length <= 32));
          return (
            <div key={index} className="my-6 overflow-x-auto rounded-[var(--radius-md)] border border-[var(--line)]">
              <table className={`w-full border-collapse text-left text-sm ${compact ? 'min-w-0' : 'min-w-[620px]'}`}>
                {head && (
                  <thead className="bg-[var(--surface-1)] text-[var(--ink)]">
                    <tr>
                      {head.map((cell, cellIndex) => (
                        <th key={cellIndex} className="border-b border-[var(--line)] px-3.5 py-2.5 font-medium">
                          <Inline text={cell} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                )}
                <tbody>
                  {body.map((row, rowIndex) => (
                    <tr key={rowIndex} className="border-b border-[var(--line-soft)] last:border-b-0">
                      {row.map((cell, cellIndex) => (
                        <td key={cellIndex} className="px-3.5 py-2.5 align-top leading-normal text-[var(--muted)]">
                          <Inline text={cell} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        return null;
      })}
    </div>
  );
});
