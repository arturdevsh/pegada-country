import { Navigate } from 'react-router-dom';
import { useAuth } from '../store/selectors';
import RequireAuth from './RequireAuth';

export default function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { isAdmin } = useAuth();

  return (
    <RequireAuth>
      {isAdmin ? children : <Navigate to="/" replace />}
    </RequireAuth>
  );
}
