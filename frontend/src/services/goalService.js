import api, { unwrapResponse } from './api';

export const goalService = {
  async getDashboardSummary(signal) {
    const response = await api.get('/dashboard', { signal });
    return unwrapResponse(response);
  },

  async getGoals(params = {}, signal) {
    const response = await api.get('/goals', { params, signal });
    return unwrapResponse(response);
  },

  async getGoalById(goalId, signal) {
    const response = await api.get(`/goals/${goalId}`, { signal });
    return unwrapResponse(response);
  },

  async createGoal(payload) {
    const response = await api.post('/goals', payload);
    return unwrapResponse(response);
  },

  async updateGoal(goalId, payload) {
    const response = await api.put(`/goals/${goalId}`, payload);
    return unwrapResponse(response);
  },

  async deleteGoal(goalId) {
    const response = await api.delete(`/goals/${goalId}`);
    return unwrapResponse(response);
  },

  async addMilestone(goalId, payload) {
    const response = await api.post(`/goals/${goalId}/milestones`, payload);
    return unwrapResponse(response);
  },

  async updateMilestone(milestoneId, payload) {
    const response = await api.put(`/milestones/${milestoneId}`, payload);
    return unwrapResponse(response);
  },

  async deleteMilestone(milestoneId) {
    const response = await api.delete(`/milestones/${milestoneId}`);
    return unwrapResponse(response);
  },

  async addTask(milestoneId, payload) {
    const response = await api.post(`/milestones/${milestoneId}/tasks`, payload);
    return unwrapResponse(response);
  },

  async toggleTask(taskId, completed) {
    const response = await api.patch(`/tasks/${taskId}`, { completed });
    return unwrapResponse(response);
  },

  async deleteTask(taskId) {
    const response = await api.delete(`/tasks/${taskId}`);
    return unwrapResponse(response);
  },
};
