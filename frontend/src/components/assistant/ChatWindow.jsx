import React, { useEffect, useRef } from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import Loader from '../common/Loader';
import Button from '../common/Button';

export function ChatWindow({
  messages = [],
  suggestedPrompts = [],
  loadingMessages = false,
  sending = false,
  error = '',
  onRetry,
  onSend,
  onStop,
}) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        minHeight: 520,
        backgroundColor: 'var(--bg-surface)',
        border: '1px solid var(--border-hairline)',
        borderRadius: 'var(--radius-md)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: 'var(--space-5)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-5)',
        }}
      >
        {loadingMessages ? (
          <Loader label="Loading conversation history..." />
        ) : messages.length === 0 ? (
          <div style={{ margin: 'auto', maxWidth: 520, textAlign: 'center', padding: 'var(--space-6) 0' }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--color-forest-soft)',
                color: 'var(--color-forest)',
                display: 'grid',
                placeItems: 'center',
                margin: '0 auto var(--space-3)',
              }}
            >
              <Sparkles size={20} />
            </div>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-xl)' }}>
              Academic Learning Assistant
            </h2>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 6 }}>
              Explore concepts, debug code snippets, or ask how to structure your upcoming study milestone.
            </p>

            {suggestedPrompts.length > 0 && (
              <div
                style={{
                  marginTop: 'var(--space-5)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  gap: 8,
                }}
              >
                {suggestedPrompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onSend?.(typeof prompt === 'string' ? prompt : prompt.text)}
                    style={{
                      padding: '7px 12px',
                      backgroundColor: 'var(--bg-elevated)',
                      border: '1px solid var(--border-strong)',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: 'var(--text-xs)',
                      color: 'var(--text-primary)',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    {typeof prompt === 'string' ? prompt : prompt.text}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          messages.map((msg, idx) => (
            <ChatMessage key={msg.id || idx} message={msg} onFollowUp={onSend} />
          ))
        )}

        {sending && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Loader inline label="Synthesizing explanation..." />
          </div>
        )}

        {error && (
          <div className="error-banner" role="alert">
            <span>{error}</span>
            {onRetry && (
              <Button variant="secondary" size="sm" icon={<RefreshCw size={13} />} onClick={onRetry}>
                Retry
              </Button>
            )}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <ChatInput onSend={onSend} onStop={onStop} loading={sending} />
    </div>
  );
}

export default ChatWindow;
