import { Card } from "@/components/admin/ui";
import { ADMIN_API } from "@/lib/admin/client";

/** How an AI agent or automation tool is pointed at the API. */
export default function ConnectGuide() {
  const spec = `${ADMIN_API}/api/external/openapi.json`;
  return (
    <Card className="flex flex-col gap-3 p-5 text-sm">
      <h2 className="font-bold">Connect an AI agent, n8n or Dify</h2>
      <p className="text-muted">
        Send the key in the <code>X-API-Key</code> header. Never put it in an app or web page that other people can open.
      </p>
      <div>
        <p className="font-semibold">OpenAPI description</p>
        <a href={spec} target="_blank" rel="noreferrer" className="break-all text-accent">
          {spec}
        </a>
      </div>
      <ul className="list-disc space-y-1 pl-5 text-muted">
        <li>Dify: add a custom tool from this address, with API key authentication in the header above.</li>
        <li>n8n: use an HTTP Request node with a Header Auth credential of the same header name.</li>
        <li>The description lists only the APIs you have made external.</li>
      </ul>
    </Card>
  );
}
