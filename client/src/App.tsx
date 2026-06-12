import { GoogleOAuthProvider } from '@react-oauth/google';
import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router-dom';

import { queryClient } from '@/api/queryClient';
import { AuthProvider } from '@/hooks/useAuth';
import { router } from '@/router';

// GoogleOAuthProvider требует непустой clientId даже если Google OAuth
// не настроен — GoogleAuthButton в этом случае покажет подсказку.
const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID ?? 'not-configured';

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <GoogleOAuthProvider clientId={googleClientId}>
        <AuthProvider>
          <RouterProvider router={router} />
        </AuthProvider>
      </GoogleOAuthProvider>
    </QueryClientProvider>
  );
}
