import { Navigate } from 'react-router';
import { useAuth } from '../../context/AuthContext';

export function RoleLandingRedirect() {
  const { user } = useAuth();

  if (user?.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }

  return <Navigate to="/courses" replace />;
}