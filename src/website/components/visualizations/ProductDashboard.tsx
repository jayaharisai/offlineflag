import { ChartVisualization } from "./ChartVisualization";
import { ProductMockup } from "./ProductMockup";
import styles from "./ProductDashboard.module.css";

type Cell = { on: boolean; percent: number };

const flags: { name: string; on: boolean; cells: [Cell, Cell, Cell] }[] = [
  { name: "new-checkout", on: true, cells: [{ on: true, percent: 100 }, { on: true, percent: 50 }, { on: true, percent: 25 }] },
  { name: "pricing-page-v2", on: true, cells: [{ on: true, percent: 100 }, { on: true, percent: 100 }, { on: false, percent: 0 }] },
  { name: "search-suggestions", on: true, cells: [{ on: true, percent: 100 }, { on: true, percent: 20 }, { on: false, percent: 0 }] },
  { name: "beta-onboarding", on: false, cells: [{ on: false, percent: 0 }, { on: false, percent: 0 }, { on: false, percent: 0 }] },
  { name: "dark-mode", on: true, cells: [{ on: true, percent: 100 }, { on: true, percent: 100 }, { on: true, percent: 100 }] },
];

/**
 * The hero picture: a made-up Offlineflag screen with layered panels that gently move, bars that
 * fill, and a "saved" notice that comes and goes. Everything is sample data and says so.
 */
export function ProductDashboard() {
  return (
    <div className={styles.stage}>
      <ProductMockup label="Illustration of the Offlineflag flags list with a rollout chart" title="app.offlineflag.com / flags">
        <div className={styles.app}>
          <div className={styles.side}>
            <div className={styles.brand}>
              <span className={styles.brandMark} />
              Offlineflag
            </div>
            <span className={`${styles.navItem} ${styles.navActive}`}>Flags</span>
            <span className={styles.navItem}>SDK & Integration</span>
            <span className={styles.navItem}>Settings</span>
          </div>
          <div className={styles.main}>
            <div className={styles.mainHead}>
              <span className={styles.mainTitle}>Flags</span>
              <span className={styles.search}>Search flags by name or key</span>
            </div>
            <div className={styles.table}>
              <div className={`${styles.row} ${styles.headRow}`}>
                <span>Flag</span>
                <span>Development</span>
                <span>Staging</span>
                <span className={styles.hideSmall}>Production</span>
              </div>
              {flags.map((flag, index) => (
                <div className={styles.row} key={flag.name} style={{ "--i": index } as React.CSSProperties}>
                  <span className={styles.flag}>
                    <span className={`${styles.toggle} ${flag.on ? styles.toggleOn : ""}`} />
                    <span className={styles.flagName}>{flag.name}</span>
                  </span>
                  {flag.cells.map((cell, cellIndex) => (
                    <span className={`${styles.cell} ${cellIndex === 2 ? styles.hideSmall : ""}`} key={cellIndex}>
                      <span className={`${styles.status} ${cell.on ? styles.statusOn : ""}`}>
                        <span className={styles.statusDot} />
                        {cell.on ? `On · ${cell.percent}%` : "Off"}
                      </span>
                      <span className={styles.bar}>
                        <span className={styles.barFill} style={{ width: `${cell.percent}%` }} />
                      </span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </ProductMockup>
      <div aria-hidden="true" className={styles.rollout}>
        <div className={styles.rolloutLabel}>
          <span>new-checkout · Production</span>
          <span>Rollout</span>
        </div>
        <div className={styles.rolloutValue}>25%</div>
        <ChartVisualization height={70} points={[8, 14, 12, 22, 30, 28, 40, 52, 60, 74]} />
      </div>
      <div aria-hidden="true" className={styles.toast}>
        <span className={styles.toastDot} />
        Saved. Production rollout is now 50%.
      </div>
      <p className={styles.caption}>Illustrative screen with sample data.</p>
    </div>
  );
}
