import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { authApi } from '@/api/auth';
import { Button } from '@/components/Button';
import { CEFR_LABELS, CEFR_LEVELS } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { wordsKeys } from '@/hooks/useWords';
import type { CefrLevel } from '@/types';
import { getApiErrorMessage } from '@/utils';

import styles from './LevelSelector.module.scss';

export function LevelSelector() {
  const { user, setUser } = useAuth();
  const qc = useQueryClient();
  const [selected, setSelected] = useState<CefrLevel>(user?.currentLevel ?? 'A1');
  const [saved, setSaved] = useState(false);

  const mutation = useMutation({
    mutationFn: authApi.updateLevel,
    onSuccess: (updatedUser) => {
      setUser(updatedUser);
      // Набор слов зависит от уровня — сбрасываем кеш
      qc.invalidateQueries({ queryKey: wordsKeys.current });
      qc.invalidateQueries({ queryKey: wordsKeys.stats });
      setSaved(true);
    },
  });

  const dirty = user !== null && selected !== user.currentLevel;

  return (
    <div className={styles.selector}>
      <label className={styles.label} htmlFor="profile-level">
        Текущий уровень
      </label>
      <div className={styles.row}>
        <select
          id="profile-level"
          className={styles.select}
          value={selected}
          onChange={(e) => {
            setSelected(e.target.value as CefrLevel);
            setSaved(false);
          }}
        >
          {CEFR_LEVELS.map((level) => (
            <option key={level} value={level}>
              {CEFR_LABELS[level]}
            </option>
          ))}
        </select>
        <Button
          onClick={() => mutation.mutate(selected)}
          loading={mutation.isPending}
          disabled={!dirty}
        >
          Сохранить
        </Button>
      </div>

      {saved && !dirty && <p className={styles.success}>Уровень обновлён ✓</p>}
      {mutation.isError && (
        <p className={styles.error}>{getApiErrorMessage(mutation.error)}</p>
      )}
    </div>
  );
}
