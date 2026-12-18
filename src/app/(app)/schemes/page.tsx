import type { Metadata } from "next";

import { SchemesIndexView } from "@/components/schemes/schemes-index-view";
import { allSchemes } from "@/lib/schemes";

export const metadata: Metadata = { title: "PM-KUSUM" };

export default function SchemesPage() {
  const list = allSchemes.map((s) => ({ slug: s.slug, component: s.component }));
  return <SchemesIndexView schemes={list} />;
}
