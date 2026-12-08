import java from "./java";
import springBoot from "./spring-boot";
import react from "./react";
import angular from "./angular";
import { guide as dsa } from "./dsa";
import { deepDives } from "./deep-dives";
import streamApi from "./codebooks/java-stream-api.json";
import sql from "./codebooks/sql.json";
import type { Guide } from "./types";
import { javaPathSections, springPathSections, roadmapChapters } from "./roadmap";

export { roadmapChapters, javaChapterSlugs } from "./roadmap";

export const foundationGuides: Guide[] = [java, springBoot, react, angular].map(
  (guide) => ({
    ...guide,
    sections: [
      ...guide.sections,
      ...(deepDives[guide.slug] ?? []),
      ...(guide.slug === "java" ? javaPathSections : []),
      ...(guide.slug === "spring-boot" ? springPathSections : []),
    ],
  })
);

export const topicGuides: Guide[] = [
  ...foundationGuides.slice(0, 1),
  streamApi,
  sql,
  ...foundationGuides.slice(1),
  dsa,
];
export const guides: Guide[] = [...topicGuides, ...roadmapChapters];
