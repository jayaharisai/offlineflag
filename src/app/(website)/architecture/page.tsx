import type { Metadata } from "next";
import { Block, CardGrid, CtaBand, PageHero, Steps } from "@/website/components/pages/PageParts";

export const metadata: Metadata = { title: "Architecture", description: "How Offlineflag is built: where data lives, how apps read flags and how it stays safe.", alternates: { canonical: "/architecture" } };

export default function ArchitecturePage() {
  return (
    <>
      <PageHero crumbs={[{ label: "Architecture" }]} eyebrow="Developers" text="A small, understandable system you can run yourself." title="How Offlineflag works." />
      <Block eyebrow="The path of a flag" title="From a click to your app">
        <Steps
          steps={[
            { title: "You change a flag", text: "In the dashboard. The change is saved in PostgreSQL." },
            { title: "Your app asks", text: "It calls the HTTP API with an access key." },
            { title: "The answer comes back", text: "Status, rollout percentage and rules per environment." },
            { title: "Your code decides", text: "A short helper picks the value for each user." },
          ]}
        />
      </Block>
      <Block eyebrow="Building blocks" title="What it is made of" tone="alt">
        <CardGrid
          cards={[
            { title: "PostgreSQL", text: "Stores accounts, projects, environments, flags and the audit log. The schema changes only through versioned migrations." },
            { title: "Redis", text: "Used for rate limits on sign-in, access keys and forms." },
            { title: "Next.js app", text: "Serves the dashboard, this website and the HTTP API." },
            { title: "Docker", text: "A Dockerfile and compose file run the app, database and Redis together." },
          ]}
        />
      </Block>
      <Block eyebrow="Safety" title="Built in, not bolted on">
        <CardGrid
          cards={[
            { title: "Access keys", text: "Shown once, stored only as a hash." },
            { title: "Rate limiting", text: "Per key and per address, so a loop cannot flood it." },
            { title: "Audit log", text: "Sign-ins, edits, deletes and rollouts are recorded." },
            { title: "Security headers", text: "Set on every response." },
          ]}
        />
      </Block>
      <CtaBand />
    </>
  );
}
