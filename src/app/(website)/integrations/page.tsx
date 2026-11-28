import type { Metadata } from "next";
import { Block, CardGrid, CtaBand, PageHero } from "@/website/components/pages/PageParts";
import { sdkCategories, sdkGuides } from "@/features/sdk/sdk-guides";

export const metadata: Metadata = { title: "Integrations", description: "Read flags from 14 languages and frameworks over one HTTP API.", alternates: { canonical: "/integrations" } };

export default function IntegrationsPage() {
  return (
    <>
      <PageHero crumbs={[{ label: "Integrations" }]} eyebrow="Integrations" text="Offlineflag has one HTTP API. Each guide shows a short helper you copy into your project." title="Works with the stack you already use." />
      {sdkCategories
        .filter((category) => category.id !== "all")
        .map((category, index) => (
          <Block key={category.id} title={category.label} tone={index % 2 ? "alt" : "default"}>
            <CardGrid
              cards={sdkGuides.filter((guide) => guide.category === category.id).map((guide) => ({ title: guide.name, text: guide.install.text, href: "/docs", meta: guide.initials }))}
              min="15rem"
            />
          </Block>
        ))}
      <CtaBand />
    </>
  );
}
