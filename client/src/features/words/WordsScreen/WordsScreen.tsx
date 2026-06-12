import { Link } from 'react-router-dom';

import { Button } from '@/components/Button';
import { Loader } from '@/components/Loader';
import { WordCard } from '@/components/WordCard';
import { useAuth } from '@/hooks/useAuth';
import { useCurrentWords, useNextWords } from '@/hooks/useWords';
import { ROUTES } from '@/router/routes';
import { cefrLabel, getApiErrorMessage } from '@/utils';

import styles from './WordsScreen.module.scss';

export function WordsScreen() {
  const { user } = useAuth();
  const { data, isPending, isError, error, refetch } = useCurrentWords();
  const next = useNextWords();

  if (isPending) {
    return <Loader fullscreen />;
  }

  if (isError) {
    return (
      <div className={styles.error}>
        <p>{getApiErrorMessage(error)}</p>
        <Button variant="ghost" onClick={() => refetch()}>
          Попробовать ещё раз
        </Button>
      </div>
    );
  }

  if (data.levelCompleted) {
    return (
      <div className={styles.completed}>
        <h2>Поздравляем! 🎉</h2>
        <p>
          Вы выучили все слова уровня {user ? cefrLabel(user.currentLevel) : ''}. Перейдите в
          профиль, чтобы выбрать следующий уровень.
        </p>
        <Link to={ROUTES.profile}>
          <Button>Открыть профиль</Button>
        </Link>
      </div>
    );
  }

  return (
    <section className={styles.screen}>
      <div className={styles.heading}>
        <h1 className={styles.title}>Ваши слова на сегодня</h1>
        {user && <p className={styles.subtitle}>Уровень: {cefrLabel(user.currentLevel)}</p>}
      </div>

      <ul className={styles.grid}>
        {data.words.map((word) => (
          <li key={word.id}>
            <WordCard word={word} />
          </li>
        ))}
      </ul>

      <div className={styles.actions}>
        <Button onClick={() => next.mutate()} loading={next.isPending}>
          Я выучил эти слова — дальше
        </Button>
      </div>

      {next.isError && <p className={styles.mutationError}>{getApiErrorMessage(next.error)}</p>}
    </section>
  );
}
