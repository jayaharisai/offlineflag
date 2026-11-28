import { Fragment, type CSSProperties, type ReactNode } from "react";
import { site } from "../../config/site";
import { Container } from "../layout/Layout";
import { PrimaryButton, SecondaryButton } from "../ui/Buttons";
import { ScrollProgress } from "../ui/ScrollProgress";
import { GradientText } from "../ui/Typography";
import styles from "./Hero.module.css";
import { HeroGrid } from "./HeroGrid";

const order = (index: number) => ({ "--w": index }) as CSSProperties;

/** Each word rises out of its own mask, one after another; the sentence still reads as one heading. */
function Words({ text, from = 0 }: { text: string; from?: number }) {
  // The space sits between the word boxes: inside an inline-block it would collapse.
  return text.split(" ").map((word, index) => (
    <Fragment key={`${word}-${index}`}>
      {index > 0 ? " " : null}
      <span className={styles.word}>
        <span className={styles.wordInner} style={order(from + index)}>
          {word}
        </span>
      </span>
    </Fragment>
  ));
}

/** The first thing a visitor sees: a two-line headline, one sentence, two buttons and the product itself. */
export function Hero({ visual }: { visual?: ReactNode }) {
  return (
    // `--exit` (0 to 1 as the hero scrolls away) drives the parallax, the collage tilt and the grid fade.
    <ScrollProgress aria-labelledby="hero-title" as="section" className={styles.hero} measures={["exit"]}>
      <HeroGrid />
      <Container>
        <div className={`${styles.inner} ${styles.stagger}`}>
          <h1 className={styles.title} id="hero-title">
            <span className={styles.line}>
              <Words text="Ship with control." />
            </span>{" "}
            <span className={styles.line}>
              <span className={styles.wordInner} style={order(3)}>
                <GradientText>Release without fear.</GradientText>
              </span>
            </span>
          </h1>
          <p className={styles.text}>
            {site.name} is a feature flag platform. Switch features on or off, roll them out gradually, target the right users, roll back instantly, and see who changed what.
          </p>
          <div className={styles.actions}>
            <PrimaryButton arrow href={site.cta.primary.href}>
              {site.cta.primary.label}
            </PrimaryButton>
            <SecondaryButton href={site.cta.secondary.href}>{site.cta.secondary.label}</SecondaryButton>
          </div>
        </div>
        {/* `--through` lets phones tilt the collage in 3D as it crosses the screen. */}
        {visual ? (
          <ScrollProgress className={styles.visual} measures={["through"]}>
            {visual}
          </ScrollProgress>
        ) : null}
      </Container>
    </ScrollProgress>
  );
}
