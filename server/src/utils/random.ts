/**
 * Возвращает `count` случайных элементов массива без повторов.
 * Использует частичный Fisher–Yates shuffle: O(count) обменов вместо
 * полной перетасовки. Исходный массив не мутируется.
 */
export function pickRandom<T>(items: readonly T[], count: number): T[] {
  const arr = [...items];
  const n = Math.min(count, arr.length);
  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(Math.random() * (arr.length - i));
    [arr[i], arr[j]] = [arr[j]!, arr[i]!];
  }
  return arr.slice(0, n);
}
