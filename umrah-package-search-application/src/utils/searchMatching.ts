export interface SearchableOption {
  label: string;
  sublabel?: string;
  searchTerms?: string;
  searchAliases?: string[];
}

export type SearchMatchKind = 'direct' | 'fuzzy';

export interface SearchOptionMatch<T> {
  option: T;
  kind: SearchMatchKind;
  score: number;
}

/** Normalize case, accents/diacritics, punctuation, and whitespace for forgiving search. */
export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('id-ID')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

function compact(value: string): string {
  return normalizeSearchText(value).replace(/\s+/g, '');
}

function editDistanceAtMost(a: string, b: string, maxDistance: number): number | undefined {
  if (Math.abs(a.length - b.length) > maxDistance) return undefined;
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);

  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    let rowMinimum = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(
        current[j - 1] + 1,
        previous[j] + 1,
        previous[j - 1] + cost,
      );
      rowMinimum = Math.min(rowMinimum, current[j]);
    }
    if (rowMinimum > maxDistance) return undefined;
    previous = current;
  }

  return previous[b.length] <= maxDistance ? previous[b.length] : undefined;
}

function isDirectMatch(query: string, candidate: string): boolean {
  const normalizedQuery = normalizeSearchText(query);
  const normalizedCandidate = normalizeSearchText(candidate);
  if (!normalizedQuery || !normalizedCandidate) return false;
  if (normalizedCandidate.includes(normalizedQuery)) return true;

  const compactQuery = compact(query);
  if (compactQuery.length >= 3 && compact(candidate).includes(compactQuery)) return true;

  const queryTokens = normalizedQuery.split(' ');
  const candidateTokens = normalizedCandidate.split(' ');
  return queryTokens.every((queryToken) =>
    candidateTokens.some((candidateToken) => candidateToken.startsWith(queryToken)),
  );
}

function isFuzzyNameMatch(query: string, candidate: string): boolean {
  const queryTokens = normalizeSearchText(query).split(' ').filter(Boolean);
  const candidateTokens = normalizeSearchText(candidate).split(' ').filter(Boolean);
  if (queryTokens.length === 0 || candidateTokens.length === 0) return false;

  let fuzzyTokenCount = 0;
  for (const queryToken of queryTokens) {
    if (candidateTokens.some((candidateToken) => candidateToken.startsWith(queryToken))) continue;
    if (queryToken.length < 4) return false;

    const maxDistance = queryToken.length >= 9 ? 2 : 1;
    const bestDistance = candidateTokens.reduce<number | undefined>((best, candidateToken) => {
      const distance = editDistanceAtMost(queryToken, candidateToken, maxDistance);
      return distance !== undefined && (best === undefined || distance < best) ? distance : best;
    }, undefined);

    if (bestDistance === undefined) return false;
    fuzzyTokenCount += 1;
    // Keep fuzzy matching conservative: tolerate an error in just one query token.
    if (fuzzyTokenCount > 1) return false;
  }

  return fuzzyTokenCount === 1;
}

/**
 * Match option labels and aliases first, then use display/search metadata for direct matches.
 * Fuzzy matching is intentionally limited to names/aliases to avoid accidental matches on
 * descriptors and other supporting text.
 */
export function matchSearchOptions<T extends SearchableOption>(
  options: T[],
  query: string,
): SearchOptionMatch<T>[] {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return options.map((option) => ({ option, kind: 'direct', score: 0 }));

  const matched: SearchOptionMatch<T>[] = [];
  for (const option of options) {
    const names = [option.label, ...(option.searchAliases ?? [])];
    const metadata = [option.sublabel, option.searchTerms].filter((value): value is string => Boolean(value));
    const directCandidate = [...names, ...metadata].find((candidate) => isDirectMatch(query, candidate));

    if (directCandidate) {
      const normalized = normalizeSearchText(directCandidate);
      const score = normalized === normalizedQuery ? 4 : normalized.startsWith(normalizedQuery) ? 3 : 2;
      matched.push({ option, kind: 'direct', score });
      continue;
    }

    if (names.some((candidate) => isFuzzyNameMatch(query, candidate))) {
      matched.push({ option, kind: 'fuzzy', score: 1 });
    }
  }

  return matched.sort((a, b) => b.score - a.score);
}
