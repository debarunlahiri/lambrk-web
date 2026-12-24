import { Badge, Button, Card } from "@/components/admin/ui";
import type { ApiInfo, ApiKey } from "@/lib/admin/api";
import { formatDate } from "@/lib/admin/format";

const statusOf = (key: ApiKey) =>
  key.revokedAt
    ? ({ label: "Revoked", tone: "bad" } as const)
    : key.expiresAt && new Date(key.expiresAt) <= new Date()
      ? ({ label: "Expired", tone: "warn" } as const)
      : ({ label: "Active", tone: "good" } as const);

export default function KeyTable({
  keys,
  apis,
  onRevoke,
}: {
  keys: ApiKey[];
  apis: ApiInfo[];
  onRevoke: (key: ApiKey) => void;
}) {
  const nameOf = (id: string) => apis.find((a) => a.id === id)?.name ?? id;
  return (
    <Card className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-border bg-surface">
          <tr>
            {["Name", "Key", "Can call", "Created", "Expires", "Last used", "Status", ""].map((heading) => (
              <th key={heading} scope="col" className="whitespace-nowrap px-4 py-2 font-semibold">
                {heading || <span className="sr-only">Actions</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {keys.map((key) => (
            <tr key={key.id}>
              <td className="px-4 py-3 font-semibold">{key.name}</td>
              <td className="px-4 py-3">
                <code>{key.prefix}…</code>
              </td>
              <td className="px-4 py-3">{key.scopes.map(nameOf).join(", ")}</td>
              <td className="whitespace-nowrap px-4 py-3">{formatDate(key.createdAt)}</td>
              <td className="whitespace-nowrap px-4 py-3">{key.expiresAt ? formatDate(key.expiresAt) : "Never"}</td>
              <td className="whitespace-nowrap px-4 py-3">{key.lastUsedAt ? formatDate(key.lastUsedAt) : "Never"}</td>
              <td className="px-4 py-3">
                <Badge tone={statusOf(key).tone}>{statusOf(key).label}</Badge>
              </td>
              <td className="px-4 py-3 text-right">
                {!key.revokedAt && <Button onClick={() => onRevoke(key)}>Revoke</Button>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!keys.length && <p className="px-4 py-12 text-center text-muted">No keys yet.</p>}
    </Card>
  );
}
