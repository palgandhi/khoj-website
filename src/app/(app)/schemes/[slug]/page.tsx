import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SchemeDetailView } from "@/components/schemes/scheme-detail-view";
import { allSchemes, getScheme } from "@/lib/schemes";

export function generateStaticParams() {
  return allSchemes.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const scheme = getScheme(slug);
  return { title: scheme ? scheme.shortName : "Scheme" };
}

export default async function SchemePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const scheme = getScheme(slug);
  if (!scheme) notFound();

  return (
    <SchemeDetailView
      slug={scheme.slug}
      component={scheme.component}
      statusTone={scheme.status?.tone}
      officialUrl={scheme.officialUrl}
      officialUrlLabel={scheme.officialUrlLabel}
    />
  );
}
