import type { Guide, GuideSection } from "./types";
import { subtopicId } from "./outline";

const PAGE_SIZE = 20;
const PAGINATE_ABOVE = 40;

const weight = (section: GuideSection) => section.concepts?.length || 1;

/** Splits long guides into pages. A section split across pages keeps its id. */
export function paginate(guide: Guide): GuideSection[][] {
  if (guide.sections.reduce((n, s) => n + weight(s), 0) <= PAGINATE_ABOVE) {
    return [guide.sections];
  }

  const pages: GuideSection[][] = [[]];
  let used = 0;
  const room = () => {
    if (used >= PAGE_SIZE) {
      pages.push([]);
      used = 0;
    }
    return PAGE_SIZE - used;
  };

  for (const section of guide.sections) {
    if (!section.concepts?.length) {
      room();
      pages[pages.length - 1].push(section);
      used += 1;
      continue;
    }
    for (let start = 0; start < section.concepts.length; ) {
      const concepts = section.concepts.slice(start, start + room());
      // Intro text and examples appear only with the first chunk.
      const base =
        start === 0
          ? section
          : { id: section.id, title: `${section.title} (continued)`, paragraphs: [] };
      pages[pages.length - 1].push({ ...base, concepts });
      start += concepts.length;
      used += concepts.length;
    }
  }

  return pages;
}

export const pageHref = (slug: string, page: number) =>
  page === 1 ? `/docs/${slug}` : `/docs/${slug}/page/${page}`;

/** Returns the page URL that holds each section or subtopic anchor. */
export function anchorHrefs(guide: Guide) {
  const hrefs = new Map<string, string>();
  paginate(guide).forEach((sections, index) => {
    const base = pageHref(guide.slug, index + 1);
    for (const section of sections) {
      const titles = [...(section.concepts ?? []), ...(section.examples ?? [])];
      for (const id of [section.id, ...titles.map((t) => subtopicId(section, t.title))]) {
        if (!hrefs.has(id)) hrefs.set(id, `${base}#${id}`);
      }
    }
  });
  return (id: string) => hrefs.get(id) ?? `/docs/${guide.slug}#${id}`;
}
