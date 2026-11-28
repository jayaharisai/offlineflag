import type { Metadata } from "next";
import "@/website/styles/website.css";
import { site } from "@/website/config/site";
import { Footer } from "@/website/components/footer/Footer";
import { AnnouncementBar } from "@/website/components/navigation/AnnouncementBar";
import { Header } from "@/website/components/navigation/Header";
import { CookieConsent } from "@/website/components/ui/CookieConsent";
import { SmoothScroll } from "@/website/components/ui/SmoothScroll";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}: ${site.category}`, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { siteName: site.name, type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image" },
};

/** The shell shared by every marketing page: announcement bar, sticky header, page, footer, cookie banner and smooth wheel scrolling. */
export default function WebsiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="website">
      <a className="w-skip-link" href="#main">
        Skip to content
      </a>
      <AnnouncementBar link={{ label: "Explore what's new", href: "/docs" }} text="Introducing targeting rules and percentage rollouts." />
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <CookieConsent />
      <SmoothScroll />
    </div>
  );
}
