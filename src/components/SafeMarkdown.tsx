import { Fragment, ReactNode } from 'react';

interface SafeMarkdownProps {
  text: string;
  className?: string;
}

/**
 * Zero-HTML-injection Markdown renderer supporting only paragraphs,
 * **bold**, *italic*, `inline code`, and simple bullet/numbered lists
 * as pure React elements (no dangerouslySetInnerHTML).
 */
function renderInline(line: string, keyPrefix: string): ReactNode[] {
  const tokens: ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = pattern.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(line.slice(lastIndex, match.index));
    }
    const raw = match[0];
    const key = `${keyPrefix}-${idx++}`;
    if (raw.startsWith('**') && raw.endsWith('**')) {
      tokens.push(
        <strong key={key} className="font-semibold text-ink">
          {raw.slice(2, -2)}
        </strong>
      );
    } else if (raw.startsWith('*') && raw.endsWith('*')) {
      tokens.push(
        <em key={key} className="italic">
          {raw.slice(1, -1)}
        </em>
      );
    } else if (raw.startsWith('`') && raw.endsWith('`')) {
      tokens.push(
        <code
          key={key}
          className="rounded bg-surface px-1 py-0.5 font-mono text-[0.88em] text-scholar border border-line"
        >
          {raw.slice(1, -1)}
        </code>
      );
    } else {
      tokens.push(raw);
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < line.length) {
    tokens.push(line.slice(lastIndex));
  }
  return tokens;
}

export function SafeMarkdown({ text, className = '' }: SafeMarkdownProps) {
  const blocks = text
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <div className={`space-y-3 text-sm leading-relaxed text-ink ${className}`}>
      {blocks.map((block, blockIdx) => {
        const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
        const isBulletList =
          lines.length > 0 && lines.every((l) => /^[-*]\s+/.test(l));
        const isOrderedList =
          lines.length > 0 && lines.every((l) => /^\d+\.\s+/.test(l));

        if (isBulletList) {
          return (
            <ul key={blockIdx} className="list-disc pl-5 space-y-1.5">
              {lines.map((line, lineIdx) => (
                <li key={lineIdx}>
                  {renderInline(line.replace(/^[-*]\s+/, ''), `b-${blockIdx}-${lineIdx}`)}
                </li>
              ))}
            </ul>
          );
        }

        if (isOrderedList) {
          return (
            <ol key={blockIdx} className="list-decimal pl-5 space-y-1.5">
              {lines.map((line, lineIdx) => (
                <li key={lineIdx}>
                  {renderInline(line.replace(/^\d+\.\s+/, ''), `o-${blockIdx}-${lineIdx}`)}
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={blockIdx}>
            {lines.map((line, lineIdx) => (
              <Fragment key={lineIdx}>
                {renderInline(line, `p-${blockIdx}-${lineIdx}`)}
                {lineIdx < lines.length - 1 && <br />}
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
