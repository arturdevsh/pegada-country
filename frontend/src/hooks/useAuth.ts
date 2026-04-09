import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/auth.api';
import { useAuth as useAuthStore } from '../store/selectors';
import { ApiError } from '../types/api';

export function useAuth() {
  const store = useAuthStore();
  const navigate = useNavigate();

  const login = async (email: string, password: string) => {
    const result = await authApi.login(email, password);
    store.setAuth(result.user, result.accessToken);
    return result;
  };

  const register = async (data: { name: string; email: string; password: string; phone?: string }) => {
    const result = await authApi.register(data);
    store.setAuth(result.user, result.accessToken);
    return result;
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore errors on logout
    }
    store.clearAuth();
    navigate('/');
  };

  return {
    user: store.user,
    isAuthenticated: store.isAuthenticated,
    isAdmin: store.isAdmin,
    isInitialized: store.isInitialized,
    login,
    register,
    logout,
  };
}
