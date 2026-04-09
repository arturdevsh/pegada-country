import { apiFetch } from './client';
import { User } from '../types/models';

interface AuthResponse {
  user: User;
  accessToken: string;
}

export const authApi = {
  register: (data: { name: string; email: string; password: string; phone?: string }) =>
    apiFetch<AuthResponse>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),

  login: (email: string, password: string) =>
    apiFetch<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),

  refresh: () =>
    apiFetch<AuthResponse>('/auth/refresh', { method: 'POST' }),

  logout: () =>
    apiFetch('/auth/logout', { method: 'POST' }),
};
