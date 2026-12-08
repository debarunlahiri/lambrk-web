import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { guides } from "../../../../../../docs";
import { paginate } from "../../../../../../docs/paginate";
import GuideView from "../../../GuideView";

type Props = { params: Promise<{ slug: string; page: string }> };

export function generateStaticParams() {
  return guides.flatMap((guide) =>
    paginate(guide)
      .slice(1)
      .map((_, index) => ({ slug: guide.slug, page: String(index + 2) })),
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, page } = await params;
  const guide = guides.find((entry) => entry.slug === slug);
  return { title: guide ? `${guide.title} - page ${page}` : "Guide not found" };
}

export default async function GuideSubPage({ params }: Props) {
  const { slug, page } = await params;
  // Page 1 lives at /docs/<slug>.
  if (!/^[1-9]\d*$/.test(page) || page === "1") notFound();
  return <GuideView slug={slug} page={Number(page)} />;
}
