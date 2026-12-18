import api, { unwrapResponse } from './api';

export const progressService = {
  async getProgressOverview(params = {}, signal) {
    const response = await api.get('/progress', { params, signal });
    return unwrapResponse(response);
  },

  async getWeeklyActivity(signal) {
    const response = await api.get('/progress/weekly', { signal });
    return unwrapResponse(response);
  },

  async logStudySession(payload) {
    const response = await api.post('/progress/sessions', payload);
    return unwrapResponse(response);
  },

  async getAnalyticsOverview(params = {}, signal) {
    const response = await api.get('/analytics/overview', { params, signal });
    return unwrapResponse(response);
  },

  async getStudyTimeAnalytics(params = {}, signal) {
    const response = await api.get('/analytics/study-time', { params, signal });
    return unwrapResponse(response);
  },

  async getTopicPerformance(params = {}, signal) {
    const response = await api.get('/analytics/topic-performance', { params, signal });
    return unwrapResponse(response);
  },

  async getPlannedVsActual(params = {}, signal) {
    const response = await api.get('/analytics/planned-vs-actual', { params, signal });
    return unwrapResponse(response);
  },

  async exportAnalyticsPdf(params = {}) {
    const response = await api.get('/analytics/export/pdf', {
      params,
      responseType: 'blob',
    });
    return response.data;
  },

  async getRecommendations(params = {}, signal) {
    const response = await api.get('/recommendations', { params, signal });
    return unwrapResponse(response);
  },

  async dismissRecommendation(id) {
    const response = await api.post(`/recommendations/${id}/dismiss`);
    return unwrapResponse(response);
  },

  async getCalendarEvents(params = {}, signal) {
    const response = await api.get('/calendar', { params, signal });
    return unwrapResponse(response);
  },
};
