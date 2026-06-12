import { Loader } from '@/components/Loader';
import { useWordStats } from '@/hooks/useWords';
import { cefrLabel, formatPercent, getApiErrorMessage } from '@/utils';

import styles from './StatsList.module.scss';

export function StatsList() {
  const { data: stats, isPending, isError, error } = useWordStats();

  if (isPending) return <Loader />;
  if (isError) return <p className={styles.error}>{getApiErrorMessage(error)}</p>;

  return (
    <ul className={styles.list}>
      {stats.map(({ level, learned, total }) => (
        <li key={level} className={styles.row}>
          <div className={styles.rowHead}>
            <span className={styles.level}>{cefrLabel(level)}</span>
            <span className={styles.count}>
              {learned} / {total} ({formatPercent(learned, total)})
            </span>
          </div>
          <div className={styles.bar}>
            <div
              className={styles.fill}
              style={{ width: total > 0 ? `${(learned / total) * 100}%` : '0%' }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
