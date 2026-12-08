import type { Guide } from "../types";
import catalog from "./catalog.json";
import chapter1 from "./01.json";
import chapter2 from "./02.json";
import chapter3 from "./03.json";
import chapter4 from "./04.json";
import chapter5 from "./05.json";
import chapter6 from "./06.json";
import chapter7 from "./07.json";
import chapter8 from "./08.json";
import chapter9 from "./09.json";
import chapter10 from "./10.json";
import chapter11 from "./11.json";
import chapter12 from "./12.json";
import chapter13 from "./13.json";
import chapter14 from "./14.json";
import chapter15 from "./15.json";
import chapter16 from "./16.json";
import chapter17 from "./17.json";
import chapter18 from "./18.json";
import chapter19 from "./19.json";
import chapter20 from "./20.json";
import chapter21 from "./21.json";
import chapter22 from "./22.json";
import chapter23 from "./23.json";
import chapter24 from "./24.json";
import chapter25 from "./25.json";
import chapter26 from "./26.json";
import chapter27 from "./27.json";
import chapter28 from "./28.json";
import chapter29 from "./29.json";
import chapter30 from "./30.json";
import chapter31 from "./31.json";
import chapter32 from "./32.json";
import chapter33 from "./33.json";
import chapter34 from "./34.json";
import chapter35 from "./35.json";
import chapter36 from "./36.json";
import chapter37 from "./37.json";
import chapter38 from "./38.json";
import chapter39 from "./39.json";
import chapter40 from "./40.json";
import chapter41 from "./41.json";
import chapter42 from "./42.json";
import chapter43 from "./43.json";
import chapter44 from "./44.json";
import chapter45 from "./45.json";

export const roadmapChapters: Guide[] = [
  chapter1,
  chapter2,
  chapter3,
  chapter4,
  chapter5,
  chapter6,
  chapter7,
  chapter8,
  chapter9,
  chapter10,
  chapter11,
  chapter12,
  chapter13,
  chapter14,
  chapter15,
  chapter16,
  chapter17,
  chapter18,
  chapter19,
  chapter20,
  chapter21,
  chapter22,
  chapter23,
  chapter24,
  chapter25,
  chapter26,
  chapter27,
  chapter28,
  chapter29,
  chapter30,
  chapter31,
  chapter32,
  chapter33,
  chapter34,
  chapter35,
  chapter36,
  chapter37,
  chapter38,
  chapter39,
  chapter40,
  chapter41,
  chapter42,
  chapter43,
  chapter44,
  chapter45,
];

const JAVA_PART_COUNT = 2; // Core Java, Software Design Principles

const pathSections = catalog.map((part, index) => ({
  id: `path-part-${index + 1}`,
  title: `Learning path · ${part.title}`,
  paragraphs: [],
  links: part.chapters.map((chapter) => {
    const guide = roadmapChapters[chapter.number - 1];
    return {
      title: `${chapter.number}. ${guide.title}`,
      href: `/docs/${guide.slug}`,
      description: guide.description,
    };
  }),
}));

/** Learning-path sections for the Java guide (chapters 1-16). */
export const javaPathSections = pathSections.slice(0, JAVA_PART_COUNT);

/** Learning-path sections for the Spring Boot guide (chapters 17-45). */
export const springPathSections = pathSections.slice(JAVA_PART_COUNT);

/** Chapter slugs that belong to the Java guide; the rest belong to Spring Boot. */
export const javaChapterSlugs = new Set(
  catalog
    .slice(0, JAVA_PART_COUNT)
    .flatMap((part) => part.chapters.map((c) => roadmapChapters[c.number - 1].slug)),
);
