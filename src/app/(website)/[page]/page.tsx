import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container, Section } from "@/website/components/layout/Layout";
import { CtaBand, PageHero, Prose, SampleNotice } from "@/website/components/pages/PageParts";
import { contentPages, findContentPage } from "@/website/data/content";

export const dynamicParams = false;
export const generateStaticParams = () => contentPages.map((page) => ({ page: page.path }));

export async function generateMetadata({ params }: { params: Promise<{ page: string }> }): Promise<Metadata> {
  const page = findContentPage((await params).page);
  return page ? { title: page.title, description: page.description, alternates: { canonical: `/${page.path}` } } : {};
}

export default async function ContentPage({ params }: { params: Promise<{ page: string }> }) {
  const page = findContentPage((await params).page);
  if (!page) notFound();
  return (
    <>
      <PageHero crumbs={[{ label: page.title }]} eyebrow={page.eyebrow} text={page.description} title={page.title} />
      <Section spacing="compact">
        <Container>
          {page.template ? <SampleNotice>Template text. Have it reviewed before you rely on it.</SampleNotice> : null}
          <Prose sections={page.sections} />
        </Container>
      </Section>
      {page.eyebrow === "Legal" ? null : <CtaBand />}
    </>
  );
}
