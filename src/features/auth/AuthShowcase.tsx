import Link from "next/link";
import type { CSSProperties } from "react";
import styles from "./AuthShowcase.module.css";

const order = (index: number) => ({ "--i": index }) as CSSProperties;

const environments = [
  { name: "Development", value: 100, hot: true },
  { name: "Staging", value: 55, hot: false },
  { name: "Production", value: 25, hot: false },
];

const points = ["Percentage rollouts and targeting rules", "Instant rollback, no redeploy", "An audit log of every change"];

const Glyph = ({ path }: { path: string }) => (
  <svg aria-hidden="true" fill="none" height="26" stroke="#0c0c0c" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="26">
    <path d={path} />
  </svg>
);

/**
 * The right half of the sign-in page, in the marketing website's style: dark, a faint grid with a lime
 * and blue glow, a small product scene (sample data) and the website's headline. Only shown on screens
 * wider than 1200px; all motion is CSS and stops under reduced motion.
 */
export function AuthShowcase() {
  return (
    <aside aria-label="About Offlineflag" className={styles.panel}>
      <div className={styles.top}>
        <Link className={styles.back} href="/">
          Back to website
          <span aria-hidden="true">→</span>
        </Link>
      </div>

      <div aria-label="Illustration of a feature flag rolling out, with sample data" className={styles.scene} role="img">
        <div aria-hidden="true" className={styles.sceneInner}>
          <span className={`${styles.tile} ${styles.tileLime}`}>
            <Glyph path="M13 3 6 13h5l-1 8 8-11h-5Z" />
          </span>
          <span className={`${styles.tile} ${styles.tileBlue}`}>
            <Glyph path="m12 4 2.4 5 5.6.8-4 3.9 1 5.5-5-2.7-5 2.7 1-5.5-4-3.9 5.6-.8Z" />
          </span>

          <div className={`${styles.card} ${styles.main}`} style={order(0)}>
            <div className={styles.headRow}>
              <span className={styles.flagName}>new-checkout</span>
              <span className={styles.chip}>boolean</span>
              <span className={styles.toggle} />
            </div>
            <p className={styles.label}>Targeting · Production</p>
            <div className={styles.bigRow}>
              <span className={styles.big}>25%</span>
              <span className={styles.bigNote}>of traffic gets true</span>
            </div>
            <span className={styles.slider}>
              <span className={styles.sliderFill} />
              <span className={styles.knob} />
            </span>
            <ul className={styles.envs}>
              {environments.map((env, index) => (
                <li className={styles.env} key={env.name}>
                  <span className={styles.envLabel}>
                    <span>{env.name}</span>
                    <span className={env.hot ? styles.hot : undefined}>{env.value}%</span>
                  </span>
                  <span className={styles.track}>
                    <span className={`${styles.fill} ${env.hot ? styles.fillHot : ""}`} style={{ ...order(index), width: `${env.value}%` }} />
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className={`${styles.card} ${styles.audit}`} style={order(2)}>
            <span className={styles.avatar}>A</span>
            <span className={styles.auditText}>
              <span className={styles.auditTitle}>Rollout raised to 25%</span>
              <span className={styles.auditMeta}>alex@company.com · just now</span>
            </span>
          </div>

          <div className={`${styles.card} ${styles.live}`} style={order(3)}>
            <p className={styles.label}>Flags live</p>
            <span className={styles.liveValue}>128</span>
            <span className={styles.spark}>
              {[40, 62, 48, 70, 58, 84, 76].map((height, index) => (
                <span key={index} style={{ ...order(index), height: `${height}%` }} />
              ))}
            </span>
          </div>
        </div>
      </div>

      <div className={styles.copy}>
        <h2 className={styles.headline}>
          Ship with control.
          <br />
          <span className={styles.gradient}>Release without fear.</span>
        </h2>
        <ul className={styles.points}>
          {points.map((point) => (
            <li key={point}>
              <svg aria-hidden="true" fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" viewBox="0 0 24 24" width="18">
                <path d="m5 12 5 5 9-10" />
              </svg>
              {point}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
