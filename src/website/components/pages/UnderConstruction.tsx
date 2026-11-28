import { Container } from "../layout/Layout";
import { PrimaryButton, SecondaryButton } from "../ui/Buttons";
import styles from "./UnderConstruction.module.css";

/** Shown for any address the website does not have: big lettering, a plain message and a way back. */
export function UnderConstruction() {
  return (
    <section className={styles.wrap}>
      <Container>
        <p aria-hidden="true" className={styles.code}>
          404
        </p>
        <h1 className={styles.title}>
          This page is <span className="w-gradient-text">under construction.</span>
        </h1>
        <p className={styles.text}>We have not built this page yet, or the address is wrong. Please check back soon.</p>
        <div className={styles.actions}>
          <PrimaryButton arrow href="/">
            Back to home
          </PrimaryButton>
          <SecondaryButton href="/platform">Explore the platform</SecondaryButton>
        </div>
      </Container>
    </section>
  );
}
