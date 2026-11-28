import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { Container, Section } from "../layout/Layout";
import { Reveal } from "../ui/Reveal";
import { ScrollProgress } from "../ui/ScrollProgress";
import { withBasePath } from "../../config/deployment";
import { ArrowRightIcon } from "../ui/Icons";
import styles from "./ProductOverview.module.css";

/** Every tile names something the product really does. */
const tiles = [
  { label: "Feature flags", href: "/features/feature-flags" },
  { label: "Targeting rules", href: "/features/targeting-and-rollouts" },
  { label: "Percentage rollouts", href: "/features/targeting-and-rollouts" },
  { label: "Instant rollback", href: "/solutions/instant-rollback" },
  { label: "Environments", href: "/features/environments" },
  { label: "Variations (true, text, number, JSON)", href: "/features/feature-flags" },
  { label: "Access keys", href: "/features/access-keys-and-api" },
  { label: "HTTP API", href: "/docs/api" },
  { label: "SDK guides", href: "/integrations" },
  { label: "Audit log", href: "/features/audit-log" },
  { label: "Tags & search", href: "/features/feature-flags" },
  { label: "Review before you save", href: "/features/targeting-and-rollouts" },
];

/**
 * The panel scales in and the tiles arrive in a wave from the top-left corner. While the section crosses
 * the screen (`--through`, 0 to 1), the mark turns, the two tile columns move at different speeds, the
 * word "releases" fills with lime and the panel's edge glows brightest at the centre.
 */
export function ProductOverview() {
  return (
    <Section label="Product overview" spacing="compact">
      <Container>
        <ScrollProgress className={styles.layout} measures={["through"]}>
          <Reveal className={styles.panel} variant="scale">
            <Image alt="" aria-hidden="true" className={styles.mark} height={78} src={withBasePath("/logo/logo.svg")} width={66} />
            <h2 className={styles.title}>
              Control your <span className={styles.accent}>releases</span> in production.
            </h2>
            <div className={styles.foot}>
              <p>Switch features on, roll them out gradually and roll them back the moment something looks wrong.</p>
              <Link className={styles.button} href="/platform">
                Explore the platform
                <ArrowRightIcon aria-hidden="true" height={18} width={18} />
              </Link>
            </div>
          </Reveal>
          <Reveal as="ul" className={styles.tiles} stagger variant="scale">
            {tiles.map((tile, index) => (
              // Row plus column, so tiles on the same diagonal arrive together.
              <li key={tile.label} style={{ "--i": Math.floor(index / 2) + (index % 2) } as CSSProperties}>
                <Link className={`${styles.tile} ${styles[`shape${(index + Math.floor(index / 2)) % 2 === 0 ? "A" : "B"}`]}`} href={tile.href}>
                  {tile.label}
                </Link>
              </li>
            ))}
          </Reveal>
        </ScrollProgress>
      </Container>
    </Section>
  );
}
