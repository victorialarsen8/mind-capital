export function countWords(text: string) {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function messageWordCount(text: string, perspective: string, question: string) {
  return countWords(`${text} ${perspective} ${question}`);
}
