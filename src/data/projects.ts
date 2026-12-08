import type { CollectionEntry } from 'astro:content';

const sectionRank = { current: 0, tools: 1, shipped: 2 } as const;

/** Homepage order: Current Work → Tools & Experiments → Shipped Titles, then `order` within each. */
export function sortProjects(list: CollectionEntry<'projects'>[]) {
  return [...list].sort(
    (a, b) =>
      sectionRank[a.data.section] - sectionRank[b.data.section] ||
      a.data.order - b.data.order ||
      a.data.title.localeCompare(b.data.title),
  );
}
