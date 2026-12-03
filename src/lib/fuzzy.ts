const EXACT = 1000;
const PREFIX = 800;
const WORD_START = 600;
const SUBSTRING = 400;
const SUBSEQUENCE = 100;

function isSubsequence(query: string, text: string): boolean {
  let queryIndex = 0;
  for (const char of text) {
    if (char === query[queryIndex]) queryIndex += 1;
    if (queryIndex === query.length) return true;
  }
  return false;
}

export function scoreMatch(query: string, text: string): number {
  const needle = query.trim().toLowerCase();
  const haystack = text.toLowerCase();
  if (needle === "") return 1;
  if (haystack === needle) return EXACT;
  if (haystack.startsWith(needle)) return PREFIX - haystack.length;
  const matchIndex = haystack.indexOf(needle);
  if (matchIndex > 0) {
    const startsWord = /[\s_\-.]/.test(haystack[matchIndex - 1]);
    return (startsWord ? WORD_START : SUBSTRING) - matchIndex;
  }
  return isSubsequence(needle, haystack) ? SUBSEQUENCE : 0;
}

export function rankByQuery<T>(items: T[], query: string, getText: (item: T) => string): T[] {
  return items
    .map((item, index) => ({ item, index, score: scoreMatch(query, getText(item)) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((entry) => entry.item);
}
