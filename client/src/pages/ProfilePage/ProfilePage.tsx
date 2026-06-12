import { useNavigate } from 'react-router-dom';

import { Button } from '@/components/Button';
import { LevelSelector } from '@/features/profile/LevelSelector';
import { StatsList } from '@/features/profile/StatsList';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/router/routes';

import styles from './ProfilePage.module.scss';

export function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate(ROUTES.login);
  };

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Профиль</h1>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Аккаунт</h2>
        <p className={styles.email}>{user?.email}</p>
        <LevelSelector />
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Прогресс по уровням</h2>
        <StatsList />
      </section>

      <div>
        <Button variant="ghost" onClick={handleLogout}>
          Выйти из аккаунта
        </Button>
      </div>
    </div>
  );
}
