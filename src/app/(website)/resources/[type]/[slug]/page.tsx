import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container, Section } from "@/website/components/layout/Layout";
import { CtaBand, PageHero, SampleNotice } from "@/website/components/pages/PageParts";
import { resourceTypes, resources, type ResourceType } from "@/website/data/content";

export const dynamicParams = false;
export const generateStaticParams = () =>
  (Object.keys(resources) as ResourceType[]).flatMap((type) => resources[type].map((item) => ({ type, slug: item.slug })));

function find(type: string, slug: string) {
  if (!(type in resourceTypes)) return undefined;
  return resources[type as ResourceType].find((item) => item.slug === slug);
}

export async function generateMetadata({ params }: { params: Promise<{ type: string; slug: string }> }): Promise<Metadata> {
  const { type, slug } = await params;
  const item = find(type, slug);
  return item ? { title: item.title, description: item.description, alternates: { canonical: `/resources/${type}/${slug}` } } : {};
}

export default async function ResourcePage({ params }: { params: Promise<{ type: string; slug: string }> }) {
  const { type, slug } = await params;
  const item = find(type, slug);
  if (!item) notFound();
  const info = resourceTypes[type as ResourceType];
  return (
    <>
      <PageHero crumbs={[{ label: "Resources", href: "/resources" }, { label: info.label, href: `/resources/${type}` }, { label: item.title }]} eyebrow={`${item.tag} · ${item.date}`} text={item.description} title={item.title} />
      <Section spacing="compact">
        <Container narrow>
          {item.sample ? <SampleNotice>Sample entry. The full text goes here.</SampleNotice> : null}
        </Container>
      </Section>
      <CtaBand />
    </>
  );
}
