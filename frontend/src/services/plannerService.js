import api, { unwrapResponse } from './api';

export const plannerService = {
  async generatePlan(payload) {
    const response = await api.post('/planner/generate', payload);
    return unwrapResponse(response);
  },

  async getPlans(signal) {
    const response = await api.get('/planner/plans', { signal });
    return unwrapResponse(response);
  },

  async getSchedule(params = {}, signal) {
    const response = await api.get('/planner/schedule', { params, signal });
    return unwrapResponse(response);
  },

  async getRoadmap(params = {}, signal) {
    const response = await api.get('/planner/roadmap', { params, signal });
    return unwrapResponse(response);
  },

  async getPendingProposals(signal) {
    const response = await api.get('/planner/proposals', { signal });
    return unwrapResponse(response);
  },

  async approveProposal(proposalId, payload = {}) {
    const response = await api.post(`/planner/proposals/${proposalId}/approve`, payload);
    return unwrapResponse(response);
  },

  async rejectProposal(proposalId, reason = '') {
    const response = await api.post(`/planner/proposals/${proposalId}/reject`, { reason });
    return unwrapResponse(response);
  },

  async rescheduleTask(taskId, payload) {
    const response = await api.patch(`/planner/tasks/${taskId}/reschedule`, payload);
    return unwrapResponse(response);
  },

  async completePlannedTask(taskId, completed) {
    const response = await api.patch(`/planner/tasks/${taskId}/complete`, { completed });
    return unwrapResponse(response);
  },
};
