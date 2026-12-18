import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MessageSquarePlus, Trash2 } from 'lucide-react';
import { assistantService } from '../services/assistantService';
import { goalService } from '../services/goalService';
import { extractErrorMessage } from '../services/api';
import DashboardLayout from '../components/layout/DashboardLayout';
import ChatWindow from '../components/assistant/ChatWindow';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { useToast } from '../components/common/Toast';
import styles from './AIAssistant.module.css';

export function AIAssistant() {
  const toast = useToast();
  const requestControllerRef = useRef(null);

  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [goals, setGoals] = useState([]);
  const [selectedGoalId, setSelectedGoalId] = useState('');
  const [suggestedPrompts, setSuggestedPrompts] = useState([]);

  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [lastFailedPrompt, setLastFailedPrompt] = useState('');

  const loadSidebarData = useCallback(async (signal) => {
    const [convRes, goalRes, sugRes] = await Promise.allSettled([
      assistantService.getConversations(signal),
      goalService.getGoals({}, signal),
      assistantService.getSuggestedPrompts({}, signal),
    ]);

    if (convRes.status === 'fulfilled') {
      const list = Array.isArray(convRes.value)
        ? convRes.value
        : convRes.value?.conversations || convRes.value?.items || [];
      setConversations(list);
    }
    if (goalRes.status === 'fulfilled') {
      const list = Array.isArray(goalRes.value)
        ? goalRes.value
        : goalRes.value?.goals || goalRes.value?.items || [];
      setGoals(list);
    }
    if (sugRes.status === 'fulfilled') {
      const list = Array.isArray(sugRes.value)
        ? sugRes.value
        : sugRes.value?.suggestions || sugRes.value?.prompts || [];
      setSuggestedPrompts(list);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadSidebarData(controller.signal);
    return () => {
      controller.abort();
      requestControllerRef.current?.abort();
    };
  }, [loadSidebarData]);

  async function selectConversation(conversationId) {
    setActiveConversationId(conversationId);
    setError('');
    setLoadingMessages(true);
    try {
      const res = await assistantService.getConversationMessages(conversationId);
      const list = Array.isArray(res) ? res : res?.messages || [];
      setMessages(list);
    } catch (err) {
      const msg = extractErrorMessage(err, 'Unable to load conversation history.');
      if (msg) setError(msg);
    } finally {
      setLoadingMessages(false);
    }
  }

  function startNewConversation() {
    setActiveConversationId(null);
    setMessages([]);
    setError('');
  }

  async function handleDeleteConversation(id) {
    try {
      await assistantService.deleteConversation(id);
      setConversations((prev) => prev.filter((c) => (c.id || c.conversation_id) !== id));
      if (activeConversationId === id) {
        startNewConversation();
      }
      toast.success('Conversation deleted.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Unable to delete conversation.'));
    }
  }

  async function handleSend(text) {
    setError('');
    setLastFailedPrompt('');
    const userMsg = {
      id: `local-${Date.now()}`,
      role: 'user',
      content: text,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setSending(true);

    requestControllerRef.current?.abort();
    const controller = new AbortController();
    requestControllerRef.current = controller;

    try {
      const response = await assistantService.sendMessage(
        {
          conversationId: activeConversationId,
          message: text,
          goalId: selectedGoalId || null,
        },
        controller.signal
      );

      const nextConversationId = response?.conversation_id || activeConversationId;
      if (!activeConversationId && nextConversationId) {
        setActiveConversationId(nextConversationId);
        loadSidebarData();
      }

      const replyMsg = response?.message || {
        id: response?.id || `ai-${Date.now()}`,
        role: 'assistant',
        content: response?.reply || response?.content || '',
        sources: response?.sources || response?.resources || [],
        follow_up_questions: response?.follow_up_questions || [],
        created_at: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, replyMsg]);
    } catch (err) {
      const msg = extractErrorMessage(err, 'The AI assistant could not process your request.');
      if (msg) {
        setError(msg);
        setLastFailedPrompt(text);
      }
    } finally {
      setSending(false);
    }
  }

  function handleStop() {
    requestControllerRef.current?.abort();
    setSending(false);
  }

  return (
    <DashboardLayout>
      <div className="page-header">
        <div>
          <span className="eyebrow">Socratic Dialogue</span>
          <h1 className="page-header__title">AI Learning Assistant</h1>
          <p className="page-header__subtitle">
            Ask conceptual questions, inspect code examples, and explore verified documentation linked to your active goals.
          </p>
        </div>
      </div>

      <div className={styles.workspace}>
        <aside className={styles.threadPanel} aria-label="Conversation history and context">
          <Button
            variant="primary"
            size="sm"
            fullWidth
            icon={<MessageSquarePlus size={15} />}
            onClick={startNewConversation}
          >
            New Discussion
          </Button>

          <Input
            label="Goal context"
            as="select"
            value={selectedGoalId}
            onChange={(e) => setSelectedGoalId(e.target.value)}
          >
            <option value="">General Academic Scope</option>
            {goals.map((g) => (
              <option key={g.id || g.goal_id} value={g.id || g.goal_id}>
                {g.title}
              </option>
            ))}
          </Input>

          <div>
            <div
              style={{
                fontSize: 'var(--text-xs)',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: 'var(--text-muted)',
                marginBottom: 8,
              }}
            >
              Past Discussions
            </div>
            {conversations.length === 0 ? (
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                No saved conversations yet.
              </p>
            ) : (
              <ul className={styles.threadList}>
                {conversations.map((conv) => {
                  const id = conv.id || conv.conversation_id;
                  const isActive = activeConversationId === id;
                  return (
                    <li
                      key={id}
                      className={`${styles.threadItem} ${isActive ? styles.threadItemActive : ''}`}
                    >
                      <button
                        type="button"
                        className={styles.threadTitle}
                        onClick={() => selectConversation(id)}
                      >
                        {conv.title || conv.preview || 'Study Session'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteConversation(id)}
                        aria-label="Delete conversation"
                        style={{
                          background: 'transparent',
                          border: 0,
                          color: 'var(--text-muted)',
                          cursor: 'pointer',
                          padding: 2,
                        }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>

        <ChatWindow
          messages={messages}
          suggestedPrompts={suggestedPrompts}
          loadingMessages={loadingMessages}
          sending={sending}
          error={error}
          onRetry={lastFailedPrompt ? () => handleSend(lastFailedPrompt) : undefined}
          onSend={handleSend}
          onStop={handleStop}
        />
      </div>
    </DashboardLayout>
  );
}

export default AIAssistant;
