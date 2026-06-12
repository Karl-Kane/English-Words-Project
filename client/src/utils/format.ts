/** 7 из 10 → "70%" (без дробей, безопасно при total = 0) */
export const formatPercent = (part: number, total: number): string => {
  if (total <= 0) return '0%';
  return `${Math.round((part / total) * 100)}%`;
};

export const plural = (n: number, one: string, few: string, many: string): string => {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
};
