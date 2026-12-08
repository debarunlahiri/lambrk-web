"use server";

import { guides } from "../../../docs";
import { paginate } from "../../../docs/paginate";
import SectionList from "./SectionList";

/** Renders one batch on the server, so the browser only receives what it shows. */
export async function loadSections(slug: string, page: number) {
  const guide = guides.find((entry) => entry.slug === slug);
  const sections = guide && paginate(guide)[page - 1];
  return sections ? <SectionList sections={sections} appended /> : null;
}
