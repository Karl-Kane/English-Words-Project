import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';

import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/router/routes';

import styles from './Layout.module.scss';

export function Layout() {
  const { user, status, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate(ROUTES.login);
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    isActive ? `${styles.navLink} ${styles.navLinkActive}` : styles.navLink;

  return (
    <>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link to={ROUTES.home} className={styles.logo}>
            EnglishWords
          </Link>

          {status === 'authenticated' && user && (
            <nav className={styles.nav}>
              <NavLink to={ROUTES.home} className={navLinkClass} end>
                Слова
              </NavLink>
              <NavLink to={ROUTES.profile} className={navLinkClass}>
                Профиль
              </NavLink>
              <span className={styles.email}>{user.email}</span>
              <button type="button" className={styles.logoutBtn} onClick={handleLogout}>
                Выйти
              </button>
            </nav>
          )}

          {status === 'unauthenticated' && (
            <nav className={styles.nav}>
              <NavLink to={ROUTES.login} className={navLinkClass}>
                Войти
              </NavLink>
            </nav>
          )}
        </div>
      </header>

      <main className={styles.main}>
        <Outlet />
      </main>
    </>
  );
}
