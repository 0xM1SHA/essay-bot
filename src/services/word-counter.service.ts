// src/services/word-counter.service.ts
export function countRussianWords(text: string): number {
  // Убираем знаки препинания, оставляем буквы, дефисы и апострофы
  const cleanText = text.replace(/[^\p{L}\p{M}\-']/gu, ' ');
  
  // Разбиваем на слова
  const words = cleanText.split(/\s+/).filter(word => {
    // Слово должно содержать хотя бы одну букву и быть длиннее 1 символа
    return word.length >= 2 && /[\p{L}]/u.test(word);
  });
  
  return words.length;
}

export function isWordCountInRange(
  count: number,
  targetMin: number,
  targetMax: number
): boolean {
  return count >= targetMin && count <= targetMax;
}

export function isInRange(
  count: number,
  targetMin: number,
  targetMax: number
): boolean {
  return isWordCountInRange(count, targetMin, targetMax);
}

export function getCorrectionMessage(
  current: number,
  targetMin: number,
  targetMax: number
): string {
  if (current < targetMin) {
    return `содержит ${current} слов, что МЕНЬШЕ требуемого минимума (${targetMin} слов). Добавь аргументов, раскрой мысль подробнее, используй больше примеров из текста.`;
  }
  return `содержит ${current} слов, что БОЛЬШЕ допустимого максимума (${targetMax} слов). Сократи, убери повторы, оставь только самое важное.`;
}