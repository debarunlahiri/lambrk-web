export default function DocsTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="docs-page-transition">{children}</div>;
}
