import { CEFR_LABELS, CEFR_LEVELS } from '@/constants';
import type { CefrLevel } from '@/types';

export const cefrLabel = (level: CefrLevel): string => CEFR_LABELS[level];

export const cefrIndex = (level: CefrLevel): number => CEFR_LEVELS.indexOf(level);

/** Следующий уровень или null, если текущий — C2 */
export const nextCefrLevel = (level: CefrLevel): CefrLevel | null =>
  CEFR_LEVELS[cefrIndex(level) + 1] ?? null;
