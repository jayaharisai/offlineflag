import type { Metadata } from "next";
import { PageHero } from "@/website/components/pages/PageParts";
import { Container, Section } from "@/website/components/layout/Layout";
import { LeadForm } from "@/website/components/templates/LeadForm";

export const metadata: Metadata = { title: "Contact", description: "Talk to the Offlineflag team.", alternates: { canonical: "/contact" } };

export default function ContactPage() {
  return (
    <>
      <PageHero crumbs={[{ label: "Contact" }]} eyebrow="Contact" text="Questions, feedback or something to report? Send a message." title="Let's talk." />
      <Section spacing="compact">
        <Container narrow>
          <LeadForm kind="contact" />
        </Container>
      </Section>
    </>
  );
}
