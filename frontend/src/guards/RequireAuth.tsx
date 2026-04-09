import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../store/selectors';
import Spinner from '../components/ui/Spinner';

export default function RequireAuth({ children }: { children: React.ReactNode }) {
  const { isInitialized, isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }

  return <>{children}</>;
}
