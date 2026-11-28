import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Block, CardGrid, CheckList, CtaBand, PageHero, Steps } from "@/website/components/pages/PageParts";
import { PrimaryButton, SecondaryButton } from "@/website/components/ui/Buttons";
import { findProductPage } from "@/website/data/features";
import { findSolution, solutions } from "@/website/data/solutions";

export const dynamicParams = false;
export const generateStaticParams = () => solutions.map((solution) => ({ slug: solution.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const solution = findSolution((await params).slug);
  return solution ? { title: solution.title, description: solution.hero, alternates: { canonical: `/solutions/${solution.slug}` } } : {};
}

export default async function SolutionPage({ params }: { params: Promise<{ slug: string }> }) {
  const solution = findSolution((await params).slug);
  if (!solution) notFound();
  const related = solution.related.map(findProductPage).filter((item) => item !== undefined);
  return (
    <>
      <PageHero
        actions={
          <>
            <PrimaryButton arrow href="/get-started">Get Started</PrimaryButton>
            <SecondaryButton href="/docs">Read the Docs</SecondaryButton>
          </>
        }
        crumbs={[{ label: "Solutions", href: "/solutions" }, { label: solution.title }]}
        eyebrow={`Solutions · ${solution.audience}`}
        text={solution.hero}
        title={solution.title}
      />
      <Block eyebrow="The challenge" title="What gets in the way" tone="alt">
        <CheckList items={solution.challenges} />
      </Block>
      <Block eyebrow="Overview" title={solution.overview}>
        <CardGrid cards={solution.capabilities} />
      </Block>
      <Block eyebrow="Workflow" title="How teams do it" tone="alt">
        <Steps steps={solution.workflow} />
      </Block>
      <Block eyebrow="Outcomes" title="What you get">
        <CheckList items={solution.outcomes} />
      </Block>
      {related.length ? (
        <Block eyebrow="Related" title="Features behind this" tone="alt">
          <CardGrid cards={related.map((item) => ({ title: item.name, text: item.hero.text, href: `/features/${item.slug}` }))} />
        </Block>
      ) : null}
      <CtaBand />
    </>
  );
}
