import type { CefrLevel } from '@/types';

export const CEFR_LEVELS: readonly CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export const CEFR_LABELS: Record<CefrLevel, string> = {
  A1: 'A1 — Начальный',
  A2: 'A2 — Элементарный',
  B1: 'B1 — Средний',
  B2: 'B2 — Выше среднего',
  C1: 'C1 — Продвинутый',
  C2: 'C2 — Свободное владение',
};

export const WORDS_PER_SET = 5;
