import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';

import { Button } from '@/components/Button';
import { CEFR_LABELS, CEFR_LEVELS } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/router/routes';
import { getApiErrorMessage } from '@/utils';
import { GoogleAuthButton } from '../GoogleAuthButton';

import styles from './RegisterForm.module.scss';

const schema = z.object({
  email: z.string().email('Введите корректный email'),
  password: z.string().min(8, 'Минимум 8 символов'),
  level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']),
});

type FormValues = z.infer<typeof schema>;

export function RegisterForm() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { level: 'A1' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      await registerUser(values.email, values.password, values.level);
      navigate(ROUTES.home);
    } catch (err) {
      setServerError(getApiErrorMessage(err));
    }
  });

  return (
    <form className={styles.card} onSubmit={onSubmit} noValidate>
      <h1 className={styles.title}>Регистрация</h1>

      {serverError && <p className={styles.serverError}>{serverError}</p>}

      <div className={styles.field}>
        <label className={styles.label} htmlFor="reg-email">
          Email
        </label>
        <input
          id="reg-email"
          type="email"
          autoComplete="email"
          className={styles.input}
          {...register('email')}
        />
        {errors.email && <p className={styles.fieldError}>{errors.email.message}</p>}
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="reg-password">
          Пароль
        </label>
        <input
          id="reg-password"
          type="password"
          autoComplete="new-password"
          className={styles.input}
          {...register('password')}
        />
        {errors.password && <p className={styles.fieldError}>{errors.password.message}</p>}
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="reg-level">
          Ваш уровень английского
        </label>
        <select id="reg-level" className={styles.input} {...register('level')}>
          {CEFR_LEVELS.map((level) => (
            <option key={level} value={level}>
              {CEFR_LABELS[level]}
            </option>
          ))}
        </select>
      </div>

      <Button type="submit" loading={isSubmitting}>
        Создать аккаунт
      </Button>

      <div className={styles.divider}>или</div>

      <GoogleAuthButton />

      <p className={styles.switch}>
        Уже есть аккаунт? <Link to={ROUTES.login}>Войти</Link>
      </p>
    </form>
  );
}
