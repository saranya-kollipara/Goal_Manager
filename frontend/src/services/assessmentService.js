import api, { unwrapResponse } from './api';

export const assessmentService = {
  async getTopics(signal) {
    const response = await api.get('/assessments/topics', { signal });
    return unwrapResponse(response);
  },

  async generateQuiz(payload) {
    const response = await api.post('/assessments/generate', payload);
    return unwrapResponse(response);
  },

  async getQuiz(assessmentId, signal) {
    const response = await api.get(`/assessments/${assessmentId}`, { signal });
    return unwrapResponse(response);
  },

  async submitQuiz(assessmentId, answers, elapsedSeconds) {
    const response = await api.post(`/assessments/${assessmentId}/submit`, {
      answers,
      elapsed_seconds: elapsedSeconds,
    });
    return unwrapResponse(response);
  },

  async getQuizResults(assessmentId, signal) {
    const response = await api.get(`/assessments/${assessmentId}/results`, { signal });
    return unwrapResponse(response);
  },

  async getHistory(params = {}, signal) {
    const response = await api.get('/assessments/history', { params, signal });
    return unwrapResponse(response);
  },
};
