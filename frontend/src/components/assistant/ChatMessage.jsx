import React, { useState } from 'react';
import { BookOpen, Check, Copy, ExternalLink, Sparkles, User } from 'lucide-react';
import { formatDateTime } from '../../utils/dateUtils';
import { isSafeHttpUrl } from '../../utils/validators';

function renderInlineFormatting(text) {
  const parts = String(text).split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.85em',
            backgroundColor: 'var(--bg-subtle)',
            padding: '1px 5px',
            borderRadius: 3,
          }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function CodeBlock({ language, code }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  }

  return (
    <div
      style={{
        margin: '6px 0',
        border: '1px solid var(--border-strong)',
        borderRadius: 'var(--radius-sm)',
        overflow: 'hidden',
        backgroundColor: '#252724',
        color: '#F5F1E8',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '5px 12px',
          backgroundColor: '#1B1D1A',
          fontSize: '11px',
          color: '#C8C3B5',
          fontFamily: 'var(--font-mono)',
        }}
      >
        <span>{language}</span>
        <button
          type="button"
          onClick={handleCopy}
          style={{
            background: 'transparent',
            border: 0,
            color: '#F5F1E8',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            fontSize: '11px',
          }}
        >
          {copied ? <Check size={12} /> : <Copy size={12} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre
        style={{
          margin: 0,
          padding: '12px',
          overflowX: 'auto',
          fontFamily: 'var(--font-mono)',
          fontSize: '13px',
          lineHeight: 1.55,
        }}
      >
        <code>{code}</code>
      </pre>
    </div>
  );
}

function renderFormattedText(content) {
  if (!content) return null;
  const blocks = String(content).split(/(```[\s\S]*?```)/g);

  return blocks.map((block, index) => {
    if (block.startsWith('```') && block.endsWith('```')) {
      const lines = block.slice(3, -3).split('\n');
      const lang = lines[0]?.trim() || 'code';
      const codeBody = lines.length > 1 ? lines.slice(1).join('\n') : lines[0];
      return <CodeBlock key={index} language={lang} code={codeBody} />;
    }

    const paragraphs = block.split(/\n{2,}/).filter((p) => p.trim() !== '');
    return (
      <div key={index} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {paragraphs.map((para, pIdx) => {
          const lines = para.split('\n');
          const isList = lines.every((l) => /^\s*([-*]|\d+\.)\s+/.test(l));
          if (isList) {
            return (
              <ul key={pIdx} style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 4 }}>
                {lines.map((l, lIdx) => (
                  <li key={lIdx}>{renderInlineFormatting(l.replace(/^\s*([-*]|\d+\.)\s+/, ''))}</li>
                ))}
              </ul>
            );
          }

          if (para.startsWith('### ')) {
            return (
              <h4 key={pIdx} style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-base)', marginTop: 4 }}>
                {para.slice(4)}
              </h4>
            );
          }
          if (para.startsWith('## ')) {
            return (
              <h3 key={pIdx} style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-lg)', marginTop: 4 }}>
                {para.slice(3)}
              </h3>
            );
          }

          return (
            <p key={pIdx} style={{ whiteSpace: 'pre-wrap' }}>
              {renderInlineFormatting(para)}
            </p>
          );
        })}
      </div>
    );
  });
}

export function ChatMessage({ message, onFollowUp }) {
  const isUser = message.role === 'user';
  const sources = message.sources || message.resources || [];
  const followUps = message.follow_up_questions || message.suggestions || [];

  return (
    <article
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: isUser ? 'flex-end' : 'flex-start',
        gap: 6,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          fontSize: 'var(--text-xs)',
          color: 'var(--text-muted)',
        }}
      >
        {isUser ? <User size={13} /> : <Sparkles size={13} color="var(--color-terracotta)" />}
        <span>{isUser ? 'You' : 'GoalCentric AI Tutor'}</span>
        {message.created_at && <span>&middot; {formatDateTime(message.created_at)}</span>}
      </div>

      <div
        style={{
          maxWidth: isUser ? '78%' : '92%',
          padding: 'var(--space-4) var(--space-5)',
          borderRadius: 'var(--radius-md)',
          backgroundColor: isUser ? 'var(--color-forest)' : 'var(--bg-elevated)',
          color: isUser ? 'var(--text-inverse)' : 'var(--text-primary)',
          border: isUser ? '1px solid var(--color-forest)' : '1px solid var(--border-hairline)',
          fontSize: 'var(--text-sm)',
          lineHeight: 1.65,
        }}
      >
        {isUser ? <p style={{ whiteSpace: 'pre-wrap' }}>{message.content}</p> : renderFormattedText(message.content)}

        {!isUser && Array.isArray(sources) && sources.length > 0 && (
          <div
            style={{
              marginTop: 'var(--space-4)',
              paddingTop: 'var(--space-3)',
              borderTop: '1px solid var(--border-hairline)',
            }}
          >
            <div
              style={{
                fontSize: 'var(--text-xs)',
                fontWeight: 600,
                color: 'var(--text-muted)',
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                marginBottom: 6,
              }}
            >
              <BookOpen size={12} /> Referenced Learning Resources
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {sources.map((src, idx) =>
                isSafeHttpUrl(src.url) ? (
                  <a
                    key={idx}
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="badge badge--forest"
                    style={{ textDecoration: 'none' }}
                  >
                    {src.title || src.label || 'Reference'}
                    <ExternalLink size={11} />
                  </a>
                ) : (
                  <span key={idx} className="badge badge--neutral">
                    {src.title || src.label || String(src)}
                  </span>
                )
              )}
            </div>
          </div>
        )}

        {!isUser && Array.isArray(followUps) && followUps.length > 0 && onFollowUp && (
          <div
            style={{
              marginTop: 'var(--space-3)',
              display: 'flex',
              flexWrap: 'wrap',
              gap: 6,
            }}
          >
            {followUps.map((q, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onFollowUp(q)}
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  border: '1px solid var(--border-strong)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '4px 10px',
                  fontSize: 'var(--text-xs)',
                  cursor: 'pointer',
                  color: 'var(--text-primary)',
                }}
              >
                {q}
              </button>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

export default ChatMessage;
