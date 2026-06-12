import { GoogleLogin } from '@react-oauth/google';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/router/routes';
import { getApiErrorMessage } from '@/utils';

import styles from './GoogleAuthButton.module.scss';

export function GoogleAuthButton() {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const { loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  if (!clientId) {
    return (
      <p className={styles.hint}>
        Вход через Google не настроен — добавьте VITE_GOOGLE_CLIENT_ID в .env
      </p>
    );
  }

  return (
    <div className={styles.wrapper}>
      <GoogleLogin
        onSuccess={async (credentialResponse) => {
          if (!credentialResponse.credential) {
            setError('Google не вернул токен');
            return;
          }
          setError(null);
          try {
            await loginWithGoogle(credentialResponse.credential);
            navigate(ROUTES.home);
          } catch (err) {
            setError(getApiErrorMessage(err));
          }
        }}
        onError={() => setError('Не удалось войти через Google')}
      />
      {error && <p className={styles.error}>{error}</p>}
    </div>
  );
}
