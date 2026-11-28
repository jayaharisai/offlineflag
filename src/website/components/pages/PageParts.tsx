import Link from "next/link";
import type { ReactNode } from "react";
import { site } from "../../config/site";
import { Container, Section } from "../layout/Layout";
import { Breadcrumb } from "../navigation/Breadcrumb";
import { Accordion } from "../ui/Accordion";
import { PrimaryButton, SecondaryButton } from "../ui/Buttons";
import { ArrowRightIcon } from "../ui/Icons";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/Typography";
import styles from "./PageParts.module.css";

/** Breadcrumb plus the big headline at the top of every inner page. */
export function PageHero({
  crumbs,
  eyebrow,
  title,
  text,
  actions,
  visual,
}: {
  crumbs: { label: string; href?: string }[];
  eyebrow?: string;
  title: ReactNode;
  text?: ReactNode;
  actions?: ReactNode;
  visual?: ReactNode;
}) {
  return (
    <>
      <Breadcrumb items={crumbs} />
      <section className={styles.hero}>
        <Container>
          <div className={visual ? styles.heroSplit : undefined}>
            <div className={styles.heroText}>
              <SectionHeading as="h1" eyebrow={eyebrow} hero text={text} title={title} />
              {actions ? <div className={styles.actions}>{actions}</div> : null}
            </div>
            {visual ? <div className={styles.heroVisual}>{visual}</div> : null}
          </div>
        </Container>
      </section>
    </>
  );
}

export type Card = { title: string; text: string; href?: string; meta?: string };

/** A responsive grid of cards. A card with `href` is a link and shows an arrow. */
export function CardGrid({ cards, min = "17rem" }: { cards: Card[]; min?: string }) {
  return (
    <ul className={styles.cards} style={{ "--min": min } as React.CSSProperties}>
      {cards.map((card, index) => {
        const inner = (
          <>
            {card.meta ? <span className={styles.meta}>{card.meta}</span> : null}
            <h3 className={styles.cardTitle}>{card.title}</h3>
            <p className={styles.cardText}>{card.text}</p>
            {card.href ? (
              <span aria-hidden="true" className={styles.cardArrow}>
                <ArrowRightIcon size={18} />
              </span>
            ) : null}
          </>
        );
        return (
          <li key={card.title + index}>
            <Reveal delay={(index % 4) * 60}>
              {card.href ? (
                <Link className={`${styles.card} ${styles.cardLink}`} href={card.href}>
                  {inner}
                </Link>
              ) : (
                <div className={styles.card}>{inner}</div>
              )}
            </Reveal>
          </li>
        );
      })}
    </ul>
  );
}

/** Numbered steps in a row (a column on phones). */
export function Steps({ steps }: { steps: { title: string; text: string }[] }) {
  return (
    <ol className={styles.steps}>
      {steps.map((step, index) => (
        <li className={styles.step} key={step.title}>
          <span className={styles.stepNumber}>{String(index + 1).padStart(2, "0")}</span>
          <h3 className={styles.cardTitle}>{step.title}</h3>
          <p className={styles.cardText}>{step.text}</p>
        </li>
      ))}
    </ol>
  );
}

/** A section: heading, then anything. */
export function Block({
  eyebrow,
  title,
  text,
  children,
  tone,
  id,
}: {
  eyebrow?: string;
  title: ReactNode;
  text?: ReactNode;
  children?: ReactNode;
  tone?: "default" | "alt" | "light";
  id?: string;
}) {
  return (
    <Section id={id} spacing="compact" tone={tone}>
      <Container>
        <div className={styles.blockHead}>
          <SectionHeading eyebrow={eyebrow} text={text} title={title} />
        </div>
        {children}
      </Container>
    </Section>
  );
}

export function Faq({ items, title = "Questions" }: { items: { question: string; answer: string }[]; title?: string }) {
  return (
    <Block title={title}>
      <div className={styles.narrow}>
        <Accordion items={items} />
      </div>
    </Block>
  );
}

/** A bulleted list with check marks. */
export function CheckList({ items }: { items: string[] }) {
  return (
    <ul className={styles.checks}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

/** The closing band: one sentence and two buttons. */
export function CtaBand({ title = "Ready to release with control?", text = "Sign in and create your first flag, or read the docs first." }: { title?: string; text?: string }) {
  return (
    <Section spacing="compact">
      <Container>
        <div className={styles.band}>
          <h2 className={styles.bandTitle}>{title}</h2>
          <p className={styles.bandText}>{text}</p>
          <div className={styles.actions}>
            <PrimaryButton arrow className={styles.bandPrimary} href={site.cta.primary.href}>
              {site.cta.primary.label}
            </PrimaryButton>
            <SecondaryButton className={styles.bandSecondary} href={site.cta.docs.href}>{site.cta.docs.label}</SecondaryButton>
          </div>
        </div>
      </Container>
    </Section>
  );
}

/** Long-form reading: headed sections of paragraphs. */
export function Prose({ sections }: { sections: { heading: string; body: string[] }[] }) {
  return (
    <div className={styles.prose}>
      {sections.map((section) => (
        <section key={section.heading}>
          <h2>{section.heading}</h2>
          {section.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>
      ))}
    </div>
  );
}

/** Marks sample content that should be replaced before launch. */
export function SampleNotice({ children }: { children: ReactNode }) {
  return <p className={styles.notice}>{children}</p>;
}
