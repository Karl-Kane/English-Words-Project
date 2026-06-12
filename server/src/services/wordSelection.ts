import { CefrLevel, WordStatus, type Word } from '@prisma/client';

import { prisma } from '../lib/prisma.js';
import { HttpError } from '../middleware/errorHandler.js';
import { pickRandom } from '../utils/random.js';

export const WORDS_PER_SET = 5;

export interface WordSet {
  words: Word[];
  /** true, когда на уровне не осталось неизученных слов */
  levelCompleted: boolean;
}

export interface LevelStat {
  level: CefrLevel;
  learned: number;
  total: number;
}

async function getUserLevel(userId: string): Promise<CefrLevel> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { currentLevel: true },
  });
  if (!user) throw new HttpError(404, 'User not found', 'NoUser');
  return user.currentLevel;
}

/**
 * Текущий набор пользователя — слова со статусом SEEN на его уровне.
 * Если набора нет (первый заход или только что сменили уровень) —
 * генерируем новый.
 */
export async function getCurrentSet(userId: string): Promise<WordSet> {
  const level = await getUserLevel(userId);

  const seen = await prisma.userWordProgress.findMany({
    where: { userId, status: WordStatus.SEEN, word: { level } },
    include: { word: true },
    orderBy: { shownAt: 'asc' },
  });

  if (seen.length > 0) {
    return { words: seen.map((p) => p.word), levelCompleted: false };
  }

  return generateNewSet(userId, level);
}

/**
 * «Я выучил эти слова»: помечаем текущие SEEN-слова уровня как LEARNED
 * и выдаём следующий набор.
 */
export async function advanceToNextSet(userId: string): Promise<WordSet> {
  const level = await getUserLevel(userId);

  await prisma.userWordProgress.updateMany({
    where: { userId, status: WordStatus.SEEN, word: { level } },
    data: { status: WordStatus.LEARNED, learnedAt: new Date() },
  });

  return generateNewSet(userId, level);
}

async function generateNewSet(userId: string, level: CefrLevel): Promise<WordSet> {
  // Кандидаты — слова уровня, по которым у пользователя ещё нет прогресса.
  // На объёмах словаря (тысячи строк) выбрать id и перетасовать в JS дешевле,
  // чем городить ORDER BY random() через $queryRaw.
  const candidates = await prisma.word.findMany({
    where: { level, progress: { none: { userId } } },
    select: { id: true },
  });

  const chosen = pickRandom(candidates, WORDS_PER_SET);
  if (chosen.length === 0) {
    return { words: [], levelCompleted: true };
  }

  await prisma.userWordProgress.createMany({
    data: chosen.map((c) => ({ userId, wordId: c.id })),
    skipDuplicates: true,
  });

  const words = await prisma.word.findMany({
    where: { id: { in: chosen.map((c) => c.id) } },
  });

  return { words, levelCompleted: false };
}

/** Статистика для профиля: выучено/всего по каждому уровню. */
export async function getStats(userId: string): Promise<LevelStat[]> {
  const [learned, totals] = await Promise.all([
    prisma.word.groupBy({
      by: ['level'],
      where: { progress: { some: { userId, status: WordStatus.LEARNED } } },
      _count: { _all: true },
    }),
    prisma.word.groupBy({
      by: ['level'],
      _count: { _all: true },
    }),
  ]);

  return Object.values(CefrLevel).map((level) => ({
    level,
    learned: learned.find((l) => l.level === level)?._count._all ?? 0,
    total: totals.find((t) => t.level === level)?._count._all ?? 0,
  }));
}
