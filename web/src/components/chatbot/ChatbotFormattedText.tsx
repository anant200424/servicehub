import React from 'react';

export const renderInlineSpans = (str: string) => {
  // Tokens: **bold**, *bold/key*, `code`, |
  const parts = str.split(/(\*\*.*?\*\*|\*[^*]+?\*|`[^`]+?`|\|)/g).filter(Boolean);
  return parts.map((p, pIdx) => {
    if (p.startsWith('**') && p.endsWith('**')) {
      return (
        <strong key={pIdx} style={{ fontWeight: 700, color: 'inherit' }}>
          {p.slice(2, -2)}
        </strong>
      );
    }
    if (p.startsWith('*') && p.endsWith('*')) {
      const inner = p.slice(1, -1);
      return (
        <strong key={pIdx} style={{ fontWeight: 700, color: 'inherit' }}>
          {inner}
        </strong>
      );
    }
    if (p === '|') {
      return (
        <span key={pIdx} style={{ display: 'inline-block', margin: '0 6px', color: '#94A3B8', fontWeight: 600 }}>
          •
        </span>
      );
    }
    if (p.startsWith('`') && p.endsWith('`')) {
      return (
        <code
          key={pIdx}
          style={{
            fontFamily: 'monospace',
            fontSize: '0.82em',
            backgroundColor: 'rgba(0,0,0,0.06)',
            padding: '1px 5px',
            borderRadius: 4,
          }}
        >
          {p.slice(1, -1)}
        </code>
      );
    }
    return <span key={pIdx}>{p}</span>;
  });
};

export const renderFormattedText = (rawText: string) => {
  if (!rawText) return null;

  // 1. Pre-process text: split embedded headings glued to sentences, split embedded bullets glued to periods, strip stray table pipes
  const normalized = rawText
    .replace(/([^\n])\s*(#{1,4}\s+)/g, '$1\n\n$2')
    .replace(/(\.\s+)(-\s+)/g, '$1\n\n$2')
    .replace(/^\s*\|\s*/gm, '');

  const lines = normalized.split('\n');

  return lines.map((line, lineIdx) => {
    const trimmedLine = line.trim();
    if (trimmedLine === '') {
      return <div key={lineIdx} style={{ height: 6 }} />;
    }

    // Check for Markdown Headings (# Heading, ## Heading, ### Heading)
    const headerMatch = trimmedLine.match(/^(#{1,4})\s+(.+)$/);
    if (headerMatch) {
      const level = headerMatch[1].length;
      const headingText = headerMatch[2];
      const fontSize = level === 1 ? '1.02rem' : level === 2 ? '0.94rem' : '0.88rem';
      return (
        <div
          key={lineIdx}
          style={{
            fontWeight: 800,
            fontSize,
            color: 'inherit',
            marginTop: lineIdx > 0 ? 10 : 0,
            marginBottom: 4,
            letterSpacing: '-0.01em',
          }}
        >
          {renderInlineSpans(headingText)}
        </div>
      );
    }

    // Check for Bullet points (- item, * item, • item, + item)
    const bulletMatch = trimmedLine.match(/^[-*•+]\s+(.+)$/);
    if (bulletMatch) {
      const bulletText = bulletMatch[1];
      return (
        <div
          key={lineIdx}
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 8,
            marginLeft: 2,
            marginBottom: 4,
            lineHeight: 1.5,
          }}
        >
          <span style={{ color: '#E91E63', fontWeight: 900, lineHeight: 1.4, flexShrink: 0 }}>•</span>
          <div style={{ flex: 1 }}>{renderInlineSpans(bulletText)}</div>
        </div>
      );
    }

    // Normal text line
    return (
      <div key={lineIdx} style={{ marginBottom: 3, lineHeight: 1.5 }}>
        {renderInlineSpans(trimmedLine)}
      </div>
    );
  });
};
