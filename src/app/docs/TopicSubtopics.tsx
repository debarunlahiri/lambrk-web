import { guides } from "../../../docs";
import { buildOutline } from "../../../docs/outline";
import type { Guide } from "../../../docs/types";
import OutlineTree from "./OutlineTree";

export default function TopicSubtopics({
  guide,
  sidebar = false,
}: {
  guide: Guide;
  sidebar?: boolean;
}) {
  if (guide.sections.length === 0) {
    return null;
  }

  const outline = buildOutline(guide, (slug) =>
    guides.find((entry) => entry.slug === slug),
  );

  return (
    <OutlineTree
      className={`docs-subtopics${sidebar ? " docs-topic-menu" : ""}`}
      items={outline}
      iconSize={16}
      home={sidebar ? `/docs/${guide.slug}` : undefined}
      label={`${guide.title} contents`}
      summary={
        <span>
          {sidebar ? guide.title : "Contents"}
          {sidebar && <small>{guide.category}</small>}
        </span>
      }
    />
  );
}
