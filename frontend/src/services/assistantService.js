import api, { unwrapResponse } from './api';

export const assistantService = {
  async getConversations(signal) {
    const response = await api.get('/assistant/conversations', { signal });
    return unwrapResponse(response);
  },

  async getConversationMessages(conversationId, signal) {
    const response = await api.get(`/assistant/conversations/${conversationId}`, { signal });
    return unwrapResponse(response);
  },

  async sendMessage({ conversationId = null, message, goalId = null }, signal) {
    const response = await api.post(
      '/assistant/chat',
      {
        conversation_id: conversationId,
        message,
        goal_id: goalId,
      },
      { signal }
    );
    return unwrapResponse(response);
  },

  async deleteConversation(conversationId) {
    const response = await api.delete(`/assistant/conversations/${conversationId}`);
    return unwrapResponse(response);
  },

  async getSuggestedPrompts(params = {}, signal) {
    const response = await api.get('/assistant/suggestions', { params, signal });
    return unwrapResponse(response);
  },
};
