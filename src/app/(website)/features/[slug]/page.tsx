import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Block, CardGrid, CtaBand, Faq, PageHero, Steps } from "@/website/components/pages/PageParts";
import { PrimaryButton, SecondaryButton } from "@/website/components/ui/Buttons";
import { FeatureVisual } from "@/website/components/visualizations/FeatureVisual";
import { findProductPage, productPages } from "@/website/data/features";

export const dynamicParams = false;
export const generateStaticParams = () => productPages.map((page) => ({ slug: page.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const page = findProductPage((await params).slug);
  return page ? { title: page.name, description: page.hero.text, alternates: { canonical: `/features/${page.slug}` } } : {};
}

export default async function FeaturePage({ params }: { params: Promise<{ slug: string }> }) {
  const page = findProductPage((await params).slug);
  if (!page) notFound();
  const related = page.related.map(findProductPage).filter((item) => item !== undefined);
  return (
    <>
      <PageHero
        actions={
          <>
            <PrimaryButton arrow href="/get-started">Get Started</PrimaryButton>
            <SecondaryButton href="/docs">Read the Docs</SecondaryButton>
          </>
        }
        crumbs={[{ label: "Platform", href: "/platform" }, { label: page.name }]}
        eyebrow={page.hero.eyebrow}
        text={page.hero.text}
        title={page.hero.title}
        visual={<FeatureVisual kind={page.visual} />}
      />
      <Block eyebrow="Overview" text={page.explanation} title="What it is, in short" tone="alt">
        <CardGrid cards={[{ title: "The problem", text: page.problem.problem }, { title: "How it helps", text: page.problem.solution }]} min="22rem" />
      </Block>
      <Block eyebrow="Capabilities" title="What you can do">
        <CardGrid cards={page.capabilities} />
      </Block>
      <Block eyebrow="Workflow" title="How it works" tone="alt">
        <Steps steps={page.workflow} />
      </Block>
      <Block eyebrow="In production" title="How it is used, and why it matters">
        <CardGrid
          cards={[
            { title: "How teams use it", text: page.inProduction.how },
            { title: "How it helps", text: page.inProduction.helps },
            { title: "Why it matters", text: page.inProduction.matters },
          ]}
          min="18rem"
        />
      </Block>
      <Block eyebrow="Use cases" title="Where teams use it" tone="alt">
        <CardGrid cards={page.useCases} />
      </Block>
      <Faq items={page.faqs} />
      {related.length ? (
        <Block eyebrow="Keep exploring" title="Related">
          <CardGrid cards={related.map((item) => ({ title: item.name, text: item.hero.text, href: `/features/${item.slug}` }))} />
        </Block>
      ) : null}
      <CtaBand />
    </>
  );
}
