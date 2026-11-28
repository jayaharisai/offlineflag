import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Block, CardGrid, CtaBand, PageHero, SampleNotice } from "@/website/components/pages/PageParts";
import { resourceTypes, resources, type ResourceType } from "@/website/data/content";

export const dynamicParams = false;
export const generateStaticParams = () => (Object.keys(resourceTypes) as ResourceType[]).map((type) => ({ type }));

const isType = (value: string): value is ResourceType => value in resourceTypes;

export async function generateMetadata({ params }: { params: Promise<{ type: string }> }): Promise<Metadata> {
  const { type } = await params;
  return isType(type) ? { title: resourceTypes[type].label, description: resourceTypes[type].intro, alternates: { canonical: `/resources/${type}` } } : {};
}

export default async function ResourceTypePage({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  if (!isType(type)) notFound();
  const info = resourceTypes[type];
  const items = resources[type];
  return (
    <>
      <PageHero crumbs={[{ label: "Resources", href: "/resources" }, { label: info.label }]} eyebrow="Resources" text={info.intro} title={info.label} />
      <Block title={`All ${info.label.toLowerCase()}`}>
        {items.some((item) => item.sample) ? <SampleNotice>Sample entries. Replace them with real content before launch.</SampleNotice> : null}
        <CardGrid cards={items.map((item) => ({ title: item.title, text: item.description, href: `/resources/${type}/${item.slug}`, meta: `${item.tag} · ${item.date}` }))} />
      </Block>
      <CtaBand />
    </>
  );
}
