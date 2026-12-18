import React, { useState } from 'react';
import { Send, Square } from 'lucide-react';
import Button from '../common/Button';

export function ChatInput({ onSend, onStop, loading = false, disabled = false }) {
  const [text, setText] = useState('');

  function submit() {
    const trimmed = text.trim();
    if (!trimmed || loading || disabled) return;
    onSend?.(trimmed);
    setText('');
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      style={{
        display: 'flex',
        gap: 'var(--space-3)',
        alignItems: 'flex-end',
        padding: 'var(--space-4)',
        borderTop: '1px solid var(--border-hairline)',
        backgroundColor: 'var(--bg-surface)',
      }}
    >
      <label htmlFor="assistant-chat-input" className="sr-only">
        Ask a study question
      </label>
      <textarea
        id="assistant-chat-input"
        rows={2}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        placeholder="Ask for an explanation, worked example, or study strategy... (Enter to send, Shift+Enter for new line)"
        style={{
          flex: 1,
          resize: 'vertical',
          minHeight: 46,
          maxHeight: 160,
          padding: '10px 12px',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--border-strong)',
          backgroundColor: 'var(--bg-elevated)',
          fontSize: 'var(--text-sm)',
          lineHeight: 1.5,
        }}
      />
      {loading ? (
        <Button type="button" variant="secondary" icon={<Square size={14} />} onClick={onStop}>
          Stop
        </Button>
      ) : (
        <Button
          type="submit"
          variant="primary"
          disabled={!text.trim() || disabled}
          icon={<Send size={15} />}
        >
          Send
        </Button>
      )}
    </form>
  );
}

export default ChatInput;
