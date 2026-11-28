import type { Metadata } from "next";
import { Block, CardGrid, CtaBand, PageHero } from "@/website/components/pages/PageParts";
import { resourceTypes, type ResourceType } from "@/website/data/content";

export const metadata: Metadata = { title: "Resources", description: "Answers to common questions about Offlineflag.", alternates: { canonical: "/resources" } };

export default function ResourcesPage() {
  return (
    <>
      <PageHero crumbs={[{ label: "Resources" }]} eyebrow="Resources" text="Answers to common questions, and the documentation for everything else." title="Help and resources." />
      <Block title="Browse">
        <CardGrid cards={(Object.keys(resourceTypes) as ResourceType[]).map((type) => ({ title: resourceTypes[type].label, text: resourceTypes[type].intro, href: `/resources/${type}` }))} />
      </Block>
      <CtaBand />
    </>
  );
}
