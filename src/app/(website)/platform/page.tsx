import type { Metadata } from "next";
import { Block, CardGrid, CtaBand, PageHero, Steps } from "@/website/components/pages/PageParts";
import { FeatureVisual } from "@/website/components/visualizations/FeatureVisual";
import { PrimaryButton, SecondaryButton } from "@/website/components/ui/Buttons";
import { productPages } from "@/website/data/features";

export const metadata: Metadata = { title: "Platform", description: "Everything Offlineflag does: flags, targeting, rollouts, environments, access keys and an audit log.", alternates: { canonical: "/platform" } };

export default function PlatformPage() {
  return (
    <>
      <PageHero
        actions={
          <>
            <PrimaryButton arrow href="/get-started">Get Started</PrimaryButton>
            <SecondaryButton href="/docs">Read the docs</SecondaryButton>
          </>
        }
        crumbs={[{ label: "Platform" }]}
        eyebrow="Platform"
        text="One place to create flags, choose who sees them, roll them out in steps and keep a record of every change."
        title="Everything you need to release with control."
        visual={<FeatureVisual kind="rollout" />}
      />
      <Block eyebrow="Capabilities" title="Five parts, one workflow">
        <CardGrid cards={productPages.map((page) => ({ title: page.name, text: page.hero.text, href: `/features/${page.slug}`, meta: page.hero.eyebrow.split("·")[1]?.trim() }))} />
      </Block>
      <Block eyebrow="How it fits together" title="From idea to production" tone="alt">
        <Steps
          steps={[
            { title: "Create a flag", text: "Name it and choose its values." },
            { title: "Add it to your code", text: "Read it over HTTP with an access key." },
            { title: "Roll it out", text: "A percentage, or rules for the right people." },
            { title: "Watch and adjust", text: "Change it or switch it off, with no deploy." },
          ]}
        />
      </Block>
      <CtaBand />
    </>
  );
}
