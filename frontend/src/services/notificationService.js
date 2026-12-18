import api, { unwrapResponse } from './api';

export const notificationService = {
  async getNotifications(params = {}, signal) {
    const response = await api.get('/notifications', { params, signal });
    return unwrapResponse(response);
  },

  async markAsRead(notificationId) {
    const response = await api.patch(`/notifications/${notificationId}/read`);
    return unwrapResponse(response);
  },

  async markAllAsRead() {
    const response = await api.post('/notifications/read-all');
    return unwrapResponse(response);
  },

  async getAchievements(signal) {
    const response = await api.get('/achievements', { signal });
    return unwrapResponse(response);
  },

  async getWeeklyChallenges(signal) {
    const response = await api.get('/achievements/challenges', { signal });
    return unwrapResponse(response);
  },

  async getAdminOverview(signal) {
    const response = await api.get('/admin/overview', { signal });
    return unwrapResponse(response);
  },

  async getAdminUsers(params = {}, signal) {
    const response = await api.get('/admin/users', { params, signal });
    return unwrapResponse(response);
  },

  async updateUserRole(userId, role) {
    const response = await api.patch(`/admin/users/${userId}/role`, { role });
    return unwrapResponse(response);
  },

  async updateUserStatus(userId, active) {
    const response = await api.patch(`/admin/users/${userId}/status`, { is_active: active });
    return unwrapResponse(response);
  },
};
