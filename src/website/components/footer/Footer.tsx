import Image from "next/image";
import Link from "next/link";
import { site } from "../../config/site";
import { footerColumns, legalLinks } from "../../data/footer";
import type { CSSProperties } from "react";
import { ArrowRightIcon } from "../ui/Icons";
import { Reveal } from "../ui/Reveal";
import { ScrollProgress } from "../ui/ScrollProgress";
import { ScrollMarquee } from "./ScrollMarquee";
import { NewsletterForm } from "./NewsletterForm";
import { SocialLinks } from "./SocialLinks";
import styles from "./Footer.module.css";

const ctaCards = [
  { label: "Open source", href: "/open-source", tone: "lime" },
  { label: "Get started", href: "/get-started", tone: "purple" },
  { label: "Documentation", href: "/docs", tone: "orange" },
  { label: "Sign in", href: "/signin", tone: "blue" },
] as const;

const headline = "Ready to take control in production?";

/**
 * As the footer comes up (`--enter`), its contents lag behind the page like a curtain being lifted; the
 * mark wipes in, the cards flip up one by one, and the headline drifts faster with the scroll.
 */
export function Footer() {
  return (
    <ScrollProgress as="footer" className={styles.footer} measures={["enter"]}>
      <div className={styles.curtain}>
        <ScrollMarquee className={styles.marquee} text={headline} trackClassName={styles.marqueeTrack} />
        <h2 className="w-visually-hidden">{headline}</h2>

        <div className={styles.inner}>
          <div className={styles.ctaRow}>
            <Reveal variant="mask">
              <Image alt="" aria-hidden="true" className={styles.bigMark} height={200} src="/logo/logo.svg" width={170} />
            </Reveal>
            <Reveal as="ul" className={styles.cards} stagger variant="flip">
              {ctaCards.map((card, index) => (
                <li key={card.href} style={{ "--i": index } as CSSProperties}>
                  <Link className={`${styles.card} ${styles[card.tone]}`} href={card.href}>
                    <span className={styles.cardArrow}>
                      <ArrowRightIcon aria-hidden="true" width={16} height={16} />
                    </span>
                    <span className={styles.cardLabel}>{card.label}</span>
                    <span aria-hidden="true" className={styles.shape} />
                  </Link>
                </li>
              ))}
            </Reveal>
          </div>

          <div className={styles.top}>
            <div className={styles.brand}>
              <h3 className={styles.brandTitle}>Inboxes love {site.name}.</h3>
              <p className={styles.blurb}>
                Get the latest on controlling releases in production, with tips, insights and updates you can actually use.
              </p>
              <NewsletterForm />
              <SocialLinks />
            </div>
            <div className={styles.columns}>
              {footerColumns.map((column) => (
                <nav aria-label={column.heading} key={column.heading}>
                  <h3 className={styles.heading}>{column.heading}</h3>
                  <ul className={styles.list}>
                    {column.links.map((link) => (
                      <li key={link.href}>
                        <Link className={styles.link} href={link.href}>
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              ))}
            </div>
          </div>

          <div className={styles.bottom}>
            <span>
              © {new Date().getFullYear()} {site.name}. All rights reserved.
            </span>
            <nav aria-label="Legal" className={styles.legal}>
              {legalLinks.map((link) => (
                <Link href={link.href} key={link.href}>
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </div>
    </ScrollProgress>
  );
}
