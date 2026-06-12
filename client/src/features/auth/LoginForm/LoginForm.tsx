import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';

import { Button } from '@/components/Button';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/router/routes';
import { getApiErrorMessage } from '@/utils';
import { GoogleAuthButton } from '../GoogleAuthButton';

import styles from './LoginForm.module.scss';

const schema = z.object({
  email: z.string().email('Введите корректный email'),
  password: z.string().min(1, 'Введите пароль'),
});

type FormValues = z.infer<typeof schema>;

export function LoginForm() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      await login(values.email, values.password);
      navigate(ROUTES.home);
    } catch (err) {
      setServerError(getApiErrorMessage(err));
    }
  });

  return (
    <form className={styles.card} onSubmit={onSubmit} noValidate>
      <h1 className={styles.title}>Вход</h1>

      {serverError && <p className={styles.serverError}>{serverError}</p>}

      <div className={styles.field}>
        <label className={styles.label} htmlFor="login-email">
          Email
        </label>
        <input
          id="login-email"
          type="email"
          autoComplete="email"
          className={styles.input}
          {...register('email')}
        />
        {errors.email && <p className={styles.fieldError}>{errors.email.message}</p>}
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="login-password">
          Пароль
        </label>
        <input
          id="login-password"
          type="password"
          autoComplete="current-password"
          className={styles.input}
          {...register('password')}
        />
        {errors.password && <p className={styles.fieldError}>{errors.password.message}</p>}
      </div>

      <Button type="submit" loading={isSubmitting}>
        Войти
      </Button>

      <div className={styles.divider}>или</div>

      <GoogleAuthButton />

      <p className={styles.switch}>
        Нет аккаунта? <Link to={ROUTES.register}>Зарегистрироваться</Link>
      </p>
    </form>
  );
}
