import { Navigate } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import { getLandingPath } from '@/auth/authConstants';

export default function PublicOnlyRoute({ children }) {
  const { isAuthenticated, role, isInitializing } = useAuth();

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={getLandingPath(role)} replace />;
  }

  return children;
}
