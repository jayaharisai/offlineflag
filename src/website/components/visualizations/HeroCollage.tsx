import type { CSSProperties } from "react";
import { CountValue } from "./CountValue";
import styles from "./HeroCollage.module.css";

const at = (index: number) => ({ "--i": index }) as CSSProperties;

/** Three lines that draw themselves, in the product's accent colours. Values are 0 to 100. */
function Lines({ series }: { series: { color: string; points: number[] }[] }) {
  const height = 60;
  return (
    <svg aria-hidden="true" className={styles.lines} preserveAspectRatio="none" viewBox={`0 0 200 ${height}`}>
      <line className={styles.dash} x1="0" x2="200" y1="6" y2="6" />
      <line className={styles.dash} x1="0" x2="200" y1="30" y2="30" />
      <line className={styles.dash} x1="0" x2="200" y1="54" y2="54" />
      {series.map((line, index) => {
        const step = 200 / (line.points.length - 1);
        const path = line.points.map((value, i) => `${i === 0 ? "M" : "L"}${i * step},${height - 6 - (value / 100) * (height - 12)}`).join(" ");
        // Two lines may share a colour, so the position keeps each key unique.
        return <path className={styles.line} d={path} key={`${line.color}-${index}`} pathLength={1} stroke={line.color} style={at(index)} />;
      })}
    </svg>
  );
}

const Glyph = ({ path }: { path: string }) => (
  <svg aria-hidden="true" fill="none" height="30" stroke="#0c0c0c" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="30">
    <path d={path} />
  </svg>
);

/**
 * The hero picture: a wide, partly cropped collage of product cards (a rollout number, a chart, an
 * environment breakdown) with floating icon tiles and colourful shapes. All numbers are sample data.
 */
export function HeroCollage() {
  return (
    <div aria-label="Illustration of the Offlineflag dashboard with sample data" className={styles.stage} role="img">
      <div aria-hidden="true">
        <span className={styles.blobSmall} />
        <span className={`${styles.tile} ${styles.tileA}`}>
          <Glyph path="M13 3 6 13h5l-1 8 8-11h-5Z" />
        </span>
        <span className={`${styles.tile} ${styles.tileB}`}>
          <Glyph path="m12 4 2.4 5 5.6.8-4 3.9 1 5.5-5-2.7-5 2.7 1-5.5-4-3.9 5.6-.8Z" />
        </span>
        <div className={styles.grid}>
          <div className={styles.column}>
            <div className={styles.card} style={at(0)}>
              <div className={styles.chips}>
                <span className={styles.chip}>checkout</span>
                <span className={styles.chip}>
                  <span className={styles.chipDot} style={{ background: "#2878f5" }} />
                  onboarding
                </span>
                <span className={styles.chip}>
                  <span className={styles.chipDot} style={{ background: "#d4ff2e" }} />
                  billing
                </span>
              </div>
            </div>
            <div className={styles.card} style={at(2)}>
              <p className={styles.label}>Rollout</p>
              <div className={styles.bigRow}>
                <span className={styles.big}>
                  <CountValue suffix="%" value={42} />
                </span>
                <span className={styles.delta}>+8.4%</span>
              </div>
              <Lines
                series={[
                  { color: "#d4ff2e", points: [30, 38, 33, 41, 36, 44, 40] },
                  { color: "#8cc2ff", points: [22, 28, 26, 32, 29, 35, 33] },
                  { color: "#d4ff2e", points: [14, 20, 24, 22, 30, 28, 36] },
                ]}
              />
            </div>
          </div>

          <div className={styles.column}>
            <div className={styles.card} style={at(1)}>
              <p className={styles.label}>Errors</p>
              <div className={styles.bigRow}>
                <span className={styles.big}>
                  <CountValue decimals={1} value={0.1} />
                </span>
                <span className={styles.delta}>-6.0%</span>
              </div>
              <Lines
                series={[
                  { color: "#d4ff2e", points: [60, 40, 66, 38, 58, 44, 56, 42] },
                  { color: "#9bd13a", points: [40, 58, 34, 52, 40, 60, 36, 50] },
                  { color: "#6f8f2a", points: [30, 36, 48, 30, 44, 34, 46, 32] },
                ]}
              />
              <div className={styles.axis}>
                <span>Apr 12</span>
                <span>Apr 14</span>
              </div>
            </div>
            <div className={styles.card} style={at(3)}>
              <p className={styles.label}>Group by</p>
              <div className={styles.select}>
                <span className={styles.selectLead}>
                  <span className={styles.diamond} style={{ background: "#2878f5" }} />
                  Environment
                </span>
                <span aria-hidden="true">⌄</span>
              </div>
              <div className={styles.select}>
                <span className={styles.selectLead}>
                  <span className={styles.diamond} style={{ background: "#d4ff2e" }} />
                  Flag
                </span>
                <span aria-hidden="true">⌄</span>
              </div>
            </div>
          </div>

          <div className={styles.column}>
            <div className={styles.card} style={at(1)}>
              <div className={styles.headRow}>
                <p className={styles.label} style={{ fontSize: "clamp(1.125rem, 1.6vw, 1.5rem)", color: "#e8e8e8" }}>
                  Environment rollout
                </p>
                <span className={styles.pill}>last 7d</span>
              </div>
              {[
                { name: "Development", value: 100, hot: true },
                { name: "Staging", value: 55, hot: false },
                { name: "Production", value: 29, hot: false },
                { name: "Canary", value: 10, hot: false },
              ].map((row, index) => (
                <div className={styles.barRow} key={row.name}>
                  <div className={styles.barLabel}>
                    <span>{row.name}</span>
                    <span className={row.hot ? styles.barValue : undefined}>{row.value}%</span>
                  </div>
                  <span className={styles.track}>
                    <span className={`${styles.fill} ${row.hot ? styles.fillHot : ""}`} style={{ ...at(index), width: `${row.value}%` }} />
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className={styles.column}>
            <div className={styles.card} style={at(0)}>
              <p className={styles.label} style={{ fontSize: "clamp(1.25rem, 1.8vw, 1.75rem)", color: "#e8e8e8" }}>
                new-checkout
              </p>
              <div className={styles.select}>
                <span className={styles.selectLead}>
                  <span className={styles.diamond} style={{ background: "#2878f5" }} />
                  <span className={styles.diamond} style={{ background: "#5aa2ff" }} />
                  &nbsp;All variations ⌄
                </span>
              </div>
            </div>
            <div className={styles.card} style={at(3)}>
              <div className={styles.headRow}>
                <p className={styles.label}>Flags live</p>
                <span className={styles.pill}>last 7d</span>
              </div>
              <span className={styles.big} style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" }}>
                <CountValue value={128} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
