import { Badge, Button, Card } from "@/components/admin/ui";
import type { ApiInfo } from "@/lib/admin/api";

/** Every API that can be opened to outside apps, and whether it is. */
export default function ApiList({
  apis,
  busy,
  onToggle,
}: {
  apis: ApiInfo[];
  busy: string;
  onToggle: (api: ApiInfo) => void;
}) {
  return (
    <Card className="overflow-hidden">
      <ul className="divide-y divide-border">
        {apis.map((api) => (
          <li key={api.id} className="flex flex-wrap items-center gap-3 px-5 py-4">
            <div className="mr-auto min-w-0">
              <p className="flex items-center gap-2 font-semibold">
                {api.name}
                <Badge tone={api.external ? "warn" : "neutral"}>{api.external ? "External" : "Internal"}</Badge>
              </p>
              <p className="text-sm text-muted">{api.description}</p>
              <p className="mt-1 flex flex-wrap gap-1.5">
                {api.endpoints.map((endpoint) => (
                  <code key={endpoint} className="rounded-md bg-surface px-1.5 py-0.5 text-xs">
                    {api.method} {endpoint}
                  </code>
                ))}
              </p>
            </div>
            <Button busy={busy === api.id} onClick={() => onToggle(api)}>
              {api.external ? "Make internal" : "Make external"}
            </Button>
          </li>
        ))}
      </ul>
    </Card>
  );
}
