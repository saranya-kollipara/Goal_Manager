import axios from 'axios';
import { supabase } from '../config/supabaseClient';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

let unauthorizedCallback = null;
let refreshPromise = null;

export function setUnauthorizedHandler(callback) {
  unauthorizedCallback = callback;
}

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

async function getAccessToken() {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data?.session?.access_token || null;
}

async function refreshAccessToken() {
  if (!supabase) return null;
  if (!refreshPromise) {
    refreshPromise = supabase.auth
      .refreshSession()
      .then(({ data, error }) => {
        if (error) return null;
        return data?.session?.access_token || null;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

api.interceptors.request.use(
  async (config) => {
    const token = await getAccessToken();
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (axios.isCancel(error) || error.code === 'ERR_CANCELED') {
      return Promise.reject(error);
    }

    const originalRequest = error.config;
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true;
      const newToken = await refreshAccessToken();
      if (newToken) {
        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      }
      if (typeof unauthorizedCallback === 'function') {
        unauthorizedCallback();
      }
    }

    return Promise.reject(error);
  }
);

export function unwrapResponse(response) {
  const payload = response?.data;
  if (payload && typeof payload === 'object' && 'data' in payload && Object.keys(payload).length <= 3) {
    return payload.data;
  }
  return payload;
}

export function extractErrorMessage(error, fallback = 'An unexpected error occurred. Please try again.') {
  if (!error) return fallback;
  if (axios.isCancel(error) || error.code === 'ERR_CANCELED') {
    return '';
  }
  const data = error.response?.data;
  if (typeof data === 'string' && data.trim()) return data;
  if (data?.detail) {
    if (typeof data.detail === 'string') return data.detail;
    if (Array.isArray(data.detail) && data.detail.length > 0) {
      return data.detail.map((item) => item.msg || String(item)).join(', ');
    }
  }
  if (data?.message) return data.message;
  if (error.message === 'Network Error') {
    return 'Unable to reach the GoalCentric API server. Please check your connection or backend status.';
  }
  return error.message || fallback;
}

export default api;
