import { ApiError, ApiErrorResponse } from '../types/api';

let isRefreshing = false;
let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  try {
    const res = await fetch('/api/auth/refresh', { method: 'POST', credentials: 'include' });
    if (!res.ok) return null;
    const data = await res.json();
    // Update store outside of module to avoid circular imports
    const { useStore } = await import('../store');
    useStore.getState().setAuth(data.user, data.accessToken);
    return data.accessToken as string;
  } catch {
    return null;
  }
}

export async function apiFetch<T = unknown>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const { useStore } = await import('../store');
  const state = useStore.getState();
  const token = state.accessToken;
  const csrfToken = state.csrfToken;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(csrfToken &&
    options.method &&
    ['POST', 'PUT', 'PATCH', 'DELETE'].includes(options.method.toUpperCase())
      ? { 'X-CSRF-Token': csrfToken }
      : {}),
    ...(options.headers as Record<string, string>),
  };

  const res = await fetch(`/api${path}`, { ...options, headers, credentials: 'include' });

  // Token expired — try refresh once
  if (res.status === 401 && path !== '/auth/refresh') {
    if (!isRefreshing) {
      isRefreshing = true;
      refreshPromise = refreshAccessToken().finally(() => {
        isRefreshing = false;
        refreshPromise = null;
      });
    }
    const newToken = await refreshPromise;
    if (newToken) {
      const retryHeaders = { ...headers, Authorization: `Bearer ${newToken}` };
      const retry = await fetch(`/api${path}`, {
        ...options,
        headers: retryHeaders,
        credentials: 'include',
      });
      if (!retry.ok) {
        const err: ApiErrorResponse = await retry.json().catch(() => ({ status: 'error', message: 'Erro desconhecido' }));
        throw new ApiError(retry.status, err.message, err.details);
      }
      return retry.json() as Promise<T>;
    } else {
      // Refresh failed — clear auth
      useStore.getState().clearAuth();
      throw new ApiError(401, 'Sessão expirada. Faça login novamente.');
    }
  }

  if (!res.ok) {
    const err: ApiErrorResponse = await res.json().catch(() => ({
      status: 'error' as const,
      message: 'Erro na requisição',
    }));
    throw new ApiError(res.status, err.message, err.details);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

// Multipart upload (no Content-Type header — browser sets with boundary)
export async function apiUpload<T = unknown>(path: string, formData: FormData): Promise<T> {
  const { useStore } = await import('../store');
  const state = useStore.getState();
  const token = state.accessToken;
  const csrfToken = state.csrfToken;

  const headers: Record<string, string> = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {}),
  };

  const res = await fetch(`/api${path}`, {
    method: 'POST',
    headers,
    body: formData,
    credentials: 'include',
  });

  if (!res.ok) {
    const err: ApiErrorResponse = await res.json().catch(() => ({ status: 'error' as const, message: 'Falha no upload' }));
    throw new ApiError(res.status, err.message, err.details);
  }

  return res.json() as Promise<T>;
}
