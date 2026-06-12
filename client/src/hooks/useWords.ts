import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { wordsApi } from '@/api/words';
import type { WordSetResponse } from '@/types';

export const wordsKeys = {
  current: ['words', 'current'] as const,
  stats: ['words', 'stats'] as const,
};

export function useCurrentWords() {
  return useQuery({
    queryKey: wordsKeys.current,
    queryFn: wordsApi.current,
  });
}

export function useNextWords() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: wordsApi.next,
    onSuccess: (data: WordSetResponse) => {
      // Ответ мутации — это и есть новый «текущий набор»: кладём его
      // в кеш напрямую вместо повторного запроса.
      qc.setQueryData(wordsKeys.current, data);
      qc.invalidateQueries({ queryKey: wordsKeys.stats });
    },
  });
}

export function useWordStats() {
  return useQuery({
    queryKey: wordsKeys.stats,
    queryFn: wordsApi.stats,
  });
}
