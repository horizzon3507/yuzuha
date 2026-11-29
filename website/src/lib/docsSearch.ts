import { MASSIVE_DOC_PAGES, type MassiveDocPage } from '../data/massiveDocs.generated';

function normalizeSearchText(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

export function searchDocPages(query: string, pages: MassiveDocPage[] = MASSIVE_DOC_PAGES) {
  const normalizedQuery = normalizeSearchText(query.trim());
  if (!normalizedQuery) return null;

  const terms = normalizedQuery.split(/\s+/).filter(Boolean);
  const scored: { item: MassiveDocPage; score: number }[] = [];

  for (const item of pages) {
    const title = normalizeSearchText(item.title);
    const summary = normalizeSearchText(item.summary);
    const category = normalizeSearchText(item.category);
    const slug = normalizeSearchText(item.slug);
    const haystack = `${title} ${summary} ${category} ${slug}`;
    if (!terms.every((term) => haystack.includes(term))) continue;

    let score = 0;
    for (const term of terms) {
      if (title.includes(term)) score += 10;
      if (slug.includes(term)) score += 6;
      if (category.includes(term)) score += 4;
      if (summary.includes(term)) score += 2;
    }
    if (title === normalizedQuery) score += 30;
    if (title.startsWith(normalizedQuery)) score += 12;
    scored.push({ item, score });
  }

  return scored
    .sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title))
    .slice(0, 60)
    .map(({ item }) => item);
}
