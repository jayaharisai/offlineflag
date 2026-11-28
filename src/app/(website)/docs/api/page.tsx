import type { Metadata } from "next";
import { ApiReference } from "@/website/components/pages/ApiReference";
import { Block, CtaBand, PageHero } from "@/website/components/pages/PageParts";

export const metadata: Metadata = {
  title: "API reference",
  description: "Read flags, evaluate them for a user and read the audit log over plain HTTP, from any language.",
  alternates: { canonical: "/docs/api" },
};

export default function ApiReferencePage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "Documentation", href: "/docs" }, { label: "API reference" }]}
        eyebrow="Developers"
        text="Plain HTTP, one access key, any language. Every call is a GET."
        title="API reference."
      />
      <Block title="Everything the API can do">
        <ApiReference />
      </Block>
      <CtaBand />
    </>
  );
}
