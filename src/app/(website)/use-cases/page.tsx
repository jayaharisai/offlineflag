import type { Metadata } from "next";
import { Block, CardGrid, CtaBand, PageHero } from "@/website/components/pages/PageParts";
import { useCases } from "@/website/data/solutions";

export const metadata: Metadata = { title: "Use cases", description: "Common ways teams use feature flags.", alternates: { canonical: "/use-cases" } };

export default function UseCasesPage() {
  return (
    <>
      <PageHero crumbs={[{ label: "Use cases" }]} eyebrow="Use cases" text="Six everyday jobs a feature flag does well." title="What teams do with flags." />
      <Block title="Everyday jobs">
        <CardGrid cards={useCases} />
      </Block>
      <CtaBand />
    </>
  );
}
