import java from "./java";
import springBoot from "./spring-boot";
import react from "./react";
import angular from "./angular";
import { guide as dsa } from "./dsa";
import { deepDives } from "./deep-dives";
import playground from "./codebooks/dsa-playground.json";
import patterns from "./codebooks/dsa-patterns.json";
import assessments from "./codebooks/coding-assessments.json";
import mediumAssessments from "./codebooks/coding-assessments-medium.json";
import streams from "./codebooks/java-dsa-streams.json";
import modernJava from "./codebooks/modern-java.json";
import type { Guide } from "./types";

export const foundationGuides: Guide[] = [java, springBoot, react, angular].map(
  (guide) => ({
    ...guide,
    sections: [...guide.sections, ...(deepDives[guide.slug] ?? [])],
  })
);

export const codebooks: Guide[] = [
  playground,
  patterns,
  assessments,
  mediumAssessments,
  streams,
  modernJava,
];

export const topicGuides: Guide[] = [...foundationGuides, dsa];
export const guides: Guide[] = [...topicGuides, ...codebooks];
