import React from 'react';

interface MarkdownRendererProps {
  content: string;
}

function renderInline(text: string): React.ReactNode[] {
  const tokens: React.ReactNode[] = [];
  let remaining = text;
  let key = 0;

  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/;

  while (remaining.length > 0) {
    const match = pattern.exec(remaining);
    if (!match) {
      tokens.push(remaining);
      break;
    }

    if (match.index > 0) {
      tokens.push(remaining.slice(0, match.index));
    }

    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      tokens.push(
        <strong key={key++} className="font-semibold text-[var(--md-sys-color-on-surface)]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      tokens.push(
        <code
          key={key++}
          className="rounded px-1.5 py-0.5 font-mono text-[0.85em]"
          style={{
            backgroundColor: 'var(--md-sys-color-primary-container)',
            color: 'var(--md-sys-color-on-primary-container)',
          }}
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      tokens.push(
        <em key={key++} className="italic text-[var(--md-sys-color-on-surface-variant)]">
          {token.slice(1, -1)}
        </em>
      );
    }

    remaining = remaining.slice(match.index + token.length);
  }

  return tokens;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.trim().startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      elements.push(
        <pre
          key={key++}
          className="my-4 overflow-x-auto rounded-2xl bg-slate-950 p-4 font-mono text-xs leading-relaxed text-cyan-100"
        >
          <code>{codeLines.join('\n')}</code>
        </pre>
      );
      continue;
    }

    if (line.trim() === '---') {
      elements.push(
        <hr key={key++} className="my-6" style={{ borderColor: 'var(--md-sys-color-outline-variant)' }} />
      );
      i++;
      continue;
    }

    if (line.startsWith('# ')) {
      elements.push(
        <h1 key={key++} className="mb-3 mt-2 text-2xl font-bold tracking-tight">
          {renderInline(line.slice(2))}
        </h1>
      );
      i++;
      continue;
    }

    if (line.startsWith('## ')) {
      elements.push(
        <h2
          key={key++}
          className="mb-3 mt-7 border-b pb-2 text-lg font-bold"
          style={{
            borderColor: 'var(--md-sys-color-outline-variant)',
            color: 'var(--md-sys-color-primary)',
          }}
        >
          {renderInline(line.slice(3))}
        </h2>
      );
      i++;
      continue;
    }

    if (line.startsWith('### ')) {
      elements.push(
        <h3 key={key++} className="mb-2 mt-5 text-base font-semibold">
          {renderInline(line.slice(4))}
        </h3>
      );
      i++;
      continue;
    }

    if (line.startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].startsWith('> ')) {
        quoteLines.push(lines[i].slice(2));
        i++;
      }
      elements.push(
        <blockquote
          key={key++}
          className="my-4 rounded-2xl border p-4 text-sm leading-relaxed"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-low)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
        >
          {renderInline(quoteLines.join(' '))}
        </blockquote>
      );
      continue;
    }

    if (
      line.includes('|') &&
      i + 1 < lines.length &&
      lines[i + 1].trim().startsWith('|') &&
      lines[i + 1].includes('---')
    ) {
      const parseRow = (row: string) =>
        row
          .split('|')
          .slice(1, -1)
          .map((cell) => cell.trim());
      const headers = parseRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(parseRow(lines[i]));
        i++;
      }
      elements.push(
        <div
          key={key++}
          className="my-4 overflow-x-auto rounded-2xl border"
          style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
        >
          <table className="w-full border-collapse text-left text-sm">
            <thead
              className="text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)]"
              style={{ backgroundColor: 'var(--md-sys-color-surface-container-low)' }}
            >
              <tr>
                {headers.map((h, idx) => (
                  <th
                    key={idx}
                    className="border-b px-3.5 py-2.5"
                    style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                  >
                    {renderInline(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rIdx) => (
                <tr
                  key={rIdx}
                  className="border-t transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.02]"
                  style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                >
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-3.5 py-2.5 align-top text-sm">
                      {cell.split('<br>').map((part, pIdx, arr) => (
                        <React.Fragment key={pIdx}>
                          {renderInline(part)}
                          {pIdx < arr.length - 1 && <br />}
                        </React.Fragment>
                      ))}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    if (/^(\s*[-*]|\s*- \[[ x]\])\s+/.test(line)) {
      const items: { indent: number; checked?: boolean; text: string }[] = [];
      while (i < lines.length && /^(\s*[-*]\s+)/.test(lines[i])) {
        const raw = lines[i];
        const indentMatch = /^(\s*)/.exec(raw);
        const indent = indentMatch ? indentMatch[1].length : 0;
        const trimmed = raw.trim().slice(2);
        if (trimmed.startsWith('[x] ') || trimmed.startsWith('[X] ')) {
          items.push({ indent, checked: true, text: trimmed.slice(4) });
        } else if (trimmed.startsWith('[ ] ')) {
          items.push({ indent, checked: false, text: trimmed.slice(4) });
        } else {
          items.push({ indent, text: trimmed });
        }
        i++;
      }
      elements.push(
        <ul key={key++} className="my-3 space-y-1.5 text-sm leading-relaxed">
          {items.map((item, idx) => (
            <li
              key={idx}
              style={{ marginLeft: `${Math.min(item.indent * 8, 32)}px` }}
              className="flex items-start gap-2.5"
            >
              {item.checked !== undefined ? (
                <span
                  className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] font-bold ${
                    item.checked
                      ? 'border-emerald-500 bg-emerald-500 text-white'
                      : 'border-slate-400 text-transparent'
                  }`}
                >
                  ✓
                </span>
              ) : (
                <span
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: 'var(--md-sys-color-primary)' }}
                />
              )}
              <span>{renderInline(item.text)}</span>
            </li>
          ))}
        </ul>
      );
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s+/, ''));
        i++;
      }
      elements.push(
        <ol key={key++} className="my-3 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ol>
      );
      continue;
    }

    if (line.trim() === '') {
      i++;
      continue;
    }

    elements.push(
      <p key={key++} className="my-2 text-sm leading-relaxed text-[var(--md-sys-color-on-surface)]">
        {renderInline(line)}
      </p>
    );
    i++;
  }

  return <div className="max-w-none">{elements}</div>;
};
