import type { Metadata } from "next";
import { Block, CardGrid, CtaBand, PageHero, Steps } from "@/website/components/pages/PageParts";
import { sdkGuides } from "@/features/sdk/sdk-guides";

export const metadata: Metadata = { title: "Documentation", description: "Read flags over HTTP, and guides for 14 languages and frameworks.", alternates: { canonical: "/docs" } };

export default function DocsPage() {
  return (
    <>
      <PageHero crumbs={[{ label: "Documentation" }]} eyebrow="Developers" text="Everything you need to read flags from your own code." title="Documentation." />
      <Block eyebrow="Quick start" title="Read a flag in four steps">
        <Steps
          steps={[
            { title: "Create an access key", text: "In Settings, for the project you want." },
            { title: "Call the API", text: "Send the key as a Bearer token. It picks your account and project." },
            { title: "Pick the environment", text: "Use its key, such as production." },
            { title: "Decide per user", text: "Ask the evaluate endpoint, or use the helper from the guide for your stack." },
          ]}
        />
      </Block>
      <Block eyebrow="HTTP API" id="api" title="One key, a few simple calls" tone="alt">
        <CardGrid
          cards={[
            { title: "Flags", text: "List every flag with its state per environment, or fetch one flag in full.", href: "/docs/api#listFlags" },
            { title: "Evaluate", text: "Let the server decide the value for one user, in any language.", href: "/docs/api#evaluateFlag" },
            { title: "Logs", text: "Read the change history of a flag or the whole project.", href: "/docs/api#listLogs" },
            { title: "Everything else", text: "Authentication, errors, limits, caching and paging.", href: "/docs/api" },
          ]}
          min="16rem"
        />
      </Block>
      <Block eyebrow="Guides" title="Languages and frameworks">
        <CardGrid cards={sdkGuides.map((guide) => ({ title: guide.name, text: guide.install.text, meta: guide.initials }))} min="14rem" />
      </Block>
      <CtaBand />
    </>
  );
}
