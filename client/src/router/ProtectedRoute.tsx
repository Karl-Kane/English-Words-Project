import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';

import { Loader } from '@/components/Loader';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from './routes';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { status } = useAuth();

  if (status === 'loading') {
    return <Loader fullscreen />;
  }

  if (status === 'unauthenticated') {
    return <Navigate to={ROUTES.login} replace />;
  }

  return <>{children}</>;
}
