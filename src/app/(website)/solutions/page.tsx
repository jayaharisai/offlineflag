import type { Metadata } from "next";
import { Block, CardGrid, CtaBand, PageHero } from "@/website/components/pages/PageParts";
import { solutions } from "@/website/data/solutions";

export const metadata: Metadata = { title: "Solutions", description: "How teams use Offlineflag to release gradually, roll back fast and target the right users.", alternates: { canonical: "/solutions" } };

const toCard = (solution: (typeof solutions)[number]) => ({ title: solution.title, text: solution.hero, href: `/solutions/${solution.slug}` });

export default function SolutionsPage() {
  return (
    <>
      <PageHero crumbs={[{ label: "Solutions" }]} eyebrow="Solutions" text="Start from the problem you have, or from your team." title="Release with confidence, whatever you ship." />
      <Block title="By problem">
        <CardGrid cards={solutions.filter((s) => s.group === "problem").map(toCard)} />
      </Block>
      <Block title="By team" tone="alt">
        <CardGrid cards={solutions.filter((s) => s.group === "team").map(toCard)} />
      </Block>
      <CtaBand />
    </>
  );
}
