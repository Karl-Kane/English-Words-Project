import type { LevelStat, WordSetResponse } from '@/types';
import { api } from './client';

export const wordsApi = {
  async current(): Promise<WordSetResponse> {
    const { data } = await api.get<WordSetResponse>('/words/current');
    return data;
  },

  async next(): Promise<WordSetResponse> {
    const { data } = await api.post<WordSetResponse>('/words/next');
    return data;
  },

  async stats(): Promise<LevelStat[]> {
    const { data } = await api.get<{ stats: LevelStat[] }>('/words/stats');
    return data.stats;
  },
};
