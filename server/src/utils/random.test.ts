import { describe, expect, it } from 'vitest';
import { pickRandom } from './random.js';

describe('pickRandom', () => {
  const source = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  it('returns exactly `count` items when enough are available', () => {
    expect(pickRandom(source, 5)).toHaveLength(5);
  });

  it('returns all items when count exceeds array length', () => {
    expect(pickRandom(source, 100)).toHaveLength(source.length);
  });

  it('returns unique items (no duplicates)', () => {
    const picked = pickRandom(source, 10);
    expect(new Set(picked).size).toBe(picked.length);
  });

  it('returns only items from the source array', () => {
    const picked = pickRandom(source, 7);
    for (const item of picked) {
      expect(source).toContain(item);
    }
  });

  it('does not mutate the source array', () => {
    const copy = [...source];
    pickRandom(source, 5);
    expect(source).toEqual(copy);
  });

  it('returns empty array for empty input', () => {
    expect(pickRandom([], 5)).toEqual([]);
  });
});
