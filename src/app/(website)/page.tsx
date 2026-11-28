import type { Metadata } from "next";
import { HeroCollage } from "@/website/components/visualizations/HeroCollage";
import { CapabilitiesShowcase } from "@/website/components/sections/CapabilitiesShowcase";
import { ProductOverview } from "@/website/components/sections/ProductOverview";
import { Hero } from "@/website/components/sections/Hero";
import { site } from "@/website/config/site";

export const metadata: Metadata = {
  title: { absolute: `${site.name}: ${site.tagline}` },
  description: site.description,
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <Hero visual={<HeroCollage />} />
      <CapabilitiesShowcase />
      <ProductOverview />
    </>
  );
}
