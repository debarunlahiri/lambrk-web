"use client";

import { Download } from "lucide-react";
import { Button, ErrorBar } from "@/components/admin/ui";
import { downloadEvidence, type Report } from "@/lib/admin/api";
import { formatSize } from "@/lib/admin/format";
import { useAction } from "@/lib/admin/hooks";

/** A report's attachments, by name only. Nothing is shown until an admin chooses to download it. */
export default function EvidenceList({ files }: { files: NonNullable<Report["attachments"]> }) {
  const action = useAction(() => {});
  if (!files.length) return <span className="text-muted">None</span>;
  return (
    <div className="flex min-w-52 flex-col gap-1.5">
      <ErrorBar message={action.error} />
      {files.map((file) => (
        <Button
          key={file.id}
          busy={action.busy === file.id}
          onClick={() => action.run(file.id, () => downloadEvidence(file.id, file.originalName))}
          className="justify-start text-left"
        >
          <Download size={14} className="shrink-0" />
          <span className="min-w-0 truncate">{file.originalName}</span>
          <span className="shrink-0 text-xs font-normal text-muted">{formatSize(file.size)}</span>
        </Button>
      ))}
    </div>
  );
}
