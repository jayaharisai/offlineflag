import type { Metadata } from "next";
import { Block, CtaBand, PageHero, Steps } from "@/website/components/pages/PageParts";
import { PrimaryButton, SecondaryButton } from "@/website/components/ui/Buttons";

export const metadata: Metadata = { title: "Get started", description: "Create your first flag in a few minutes.", alternates: { canonical: "/get-started" } };

export default function GetStartedPage() {
  return (
    <>
      <PageHero
        actions={
          <>
            <PrimaryButton arrow href="/signin">Sign in</PrimaryButton>
            <SecondaryButton href="/docs">Read the docs</SecondaryButton>
          </>
        }
        crumbs={[{ label: "Get started" }]}
        eyebrow="Get started"
        text="Seven small steps from an empty dashboard to a flag controlling your app."
        title="Your first flag in minutes."
      />
      <Block title="The steps">
        <Steps
          steps={[
            { title: "Sign in", text: "Use the administrator account." },
            { title: "Create an account and a project", text: "In Settings." },
            { title: "Add environments", text: "Development, staging, production." },
            { title: "Create a flag", text: "Give it a name and values." },
            { title: "Create an access key", text: "It is shown once; copy it." },
            { title: "Read the flag", text: "Follow the guide for your language." },
            { title: "Roll it out", text: "A percentage, or targeting rules." },
          ]}
        />
      </Block>
      <CtaBand />
    </>
  );
}
