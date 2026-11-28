import type { Metadata } from "next";
import "@/website/styles/website.css";
import { Footer } from "@/website/components/footer/Footer";
import { AnnouncementBar } from "@/website/components/navigation/AnnouncementBar";
import { Header } from "@/website/components/navigation/Header";
import { UnderConstruction } from "@/website/components/pages/UnderConstruction";

export const metadata: Metadata = { title: "Under construction", robots: { index: false } };

/** Any unknown address: the website's own "under construction" page, with its header and footer. */
export default function NotFound() {
  return (
    <div className="website">
      <AnnouncementBar link={{ label: "Explore what's new", href: "/docs" }} text="Introducing targeting rules and percentage rollouts." />
      <Header />
      <main id="main">
        <UnderConstruction />
      </main>
      <Footer />
    </div>
  );
}
