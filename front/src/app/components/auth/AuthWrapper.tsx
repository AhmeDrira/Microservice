import { useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../../context/AuthContext';

function defaultRouteForRole(role: 'admin' | 'student') {
  return role === 'admin' ? '/admin' : '/courses';
}

export function AuthWrapper() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (isLoading || !isAuthenticated || !user) {
      return;
    }

    if (location.pathname === '/signin' || location.pathname === '/signup') {
      navigate(defaultRouteForRole(user.role), { replace: true });
    }
  }, [isLoading, isAuthenticated, user, location.pathname, navigate]);

  return <Outlet />;
}