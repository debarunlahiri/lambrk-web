import type { Guide, GuideSection } from "./types";
import { anchorHrefs } from "./paginate";

export type OutlineItem = {
  title: string;
  href: string;
  children?: OutlineItem[];
};

export function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Anchor id for a concept or worked example inside a section. */
export function subtopicId(section: GuideSection, title: string) {
  return `${section.id}--${slugify(title)}`;
}

/**
 * Builds topic > subtopic > sub-subtopic navigation from the guide data.
 * Level 2 is each section; level 3 is its concepts, worked examples, or, for
 * roadmap overview sections, the linked chapters and each chapter's topics.
 */
export function buildOutline(
  guide: Guide,
  lookup: (slug: string) => Guide | undefined,
): OutlineItem[] {
  const at = anchorHrefs(guide);

  return guide.sections.map((section) => {
    const children: OutlineItem[] = [];

    for (const link of section.links ?? []) {
      const slug = link.href.replace(/^\/docs\//, "");
      const chapter = lookup(slug);
      const chapterAt = chapter && anchorHrefs(chapter);
      const topics = chapter?.sections.flatMap((s) =>
        (s.concepts ?? []).map((concept) => ({
          title: concept.title,
          href: chapterAt!(subtopicId(s, concept.title)),
        })),
      );
      children.push({
        title: link.title,
        href: link.href,
        children: topics?.length ? topics : undefined,
      });
    }

    for (const concept of section.concepts ?? []) {
      children.push({
        title: concept.title,
        href: at(subtopicId(section, concept.title)),
      });
    }

    for (const example of section.examples ?? []) {
      children.push({
        title: example.title,
        href: at(subtopicId(section, example.title)),
      });
    }

    return {
      title: section.title,
      href: at(section.id),
      children: children.length ? children : undefined,
    };
  });
}
