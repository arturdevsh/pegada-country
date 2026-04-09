import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { authApi } from './api/auth.api';
import { useStore } from './store';
import ToastContainer from './components/ui/Toast';

export default function App() {
  const { setAuth, setInitialized, setCsrfToken } = useStore();

  useEffect(() => {
    // Fetch CSRF token on mount
    fetch('/api/csrf-token', { credentials: 'include' })
      .then((r) => r.json())
      .then((d) => setCsrfToken(d.csrfToken))
      .catch(() => {});

    // Restore auth from refresh cookie
    authApi
      .refresh()
      .then((data) => setAuth(data.user, data.accessToken))
      .catch(() => {})
      .finally(() => setInitialized());
  }, []);

  return (
    <>
      <Outlet />
      <ToastContainer />
    </>
  );
}
