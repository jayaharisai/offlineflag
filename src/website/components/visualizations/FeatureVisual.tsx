import type { VisualKind } from "../../data/features";
import { ChartVisualization } from "./ChartVisualization";
import { ProductMockup } from "./ProductMockup";
import styles from "./FeatureVisual.module.css";

const Toggle = ({ on }: { on: boolean }) => <span className={`${styles.toggle} ${on ? styles.on : ""}`} />;

function FlagsScreen() {
  const rows = [
    { name: "new-checkout", kind: "boolean", tag: "checkout", on: true },
    { name: "welcome-message", kind: "string", tag: "onboarding", on: true },
    { name: "max-upload-mb", kind: "number", tag: "limits", on: true },
    { name: "homepage-layout", kind: "json", tag: "marketing", on: false },
  ];
  return (
    <div className={styles.screen}>
      <h3 className={styles.title}>Flags</h3>
      <p className={styles.sub}>Search by name, key, description or tag</p>
      <ul className={styles.list}>
        {rows.map((row) => (
          <li className={styles.item} key={row.name}>
            <span className={styles.itemLeft}>
              <Toggle on={row.on} />
              <span className={styles.mono}>{row.name}</span>
            </span>
            <span className={styles.itemLeft}>
              <span className={styles.chip}>{row.tag}</span>
              <span className={`${styles.chip} ${styles.lime}`}>{row.kind}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function RolloutScreen() {
  return (
    <div className={styles.screen}>
      <h3 className={styles.title}>Targeting · Production</h3>
      <p className={styles.sub}>Flag is On · serving true to</p>
      <span className={styles.big}>
        25<span className={styles.muted}>% of traffic</span>
      </span>
      <div aria-hidden="true" className={styles.slider}>
        <span className={styles.sliderFill} style={{ width: "25%" }} />
        <span className={styles.sliderKnob} style={{ left: "25%" }} />
      </div>
      <ChartVisualization height={60} points={[6, 10, 9, 16, 22, 21, 30, 38, 44, 52]} />
      <ul className={styles.list}>
        <li className={styles.item}>
          <span className={styles.mono}>country is one of IN, US</span>
          <span className={`${styles.chip} ${styles.lime}`}>serve true</span>
        </li>
        <li className={styles.item}>
          <span className={styles.mono}>plan is pro</span>
          <span className={`${styles.chip} ${styles.lime}`}>serve true</span>
        </li>
      </ul>
      <span className={styles.button}>Review &amp; Save</span>
    </div>
  );
}

function EnvironmentsScreen() {
  const environments = [
    { name: "Development", color: "#7a5af8", values: ["On · 100%", "On · 100%", "On · 100%"] },
    { name: "Staging", color: "#f79009", values: ["On · 50%", "On · 100%", "Off"] },
    { name: "Production", color: "#12b76a", values: ["On · 25%", "Off", "Off"] },
  ];
  const flags = ["new-checkout", "pricing-page-v2", "dark-mode"];
  return (
    <div className={styles.screen}>
      <h3 className={styles.title}>Flags by environment</h3>
      <div className={styles.columns}>
        {environments.map((environment) => (
          <div className={styles.column} key={environment.name}>
            <span className={styles.columnHead}>
              <span className={styles.envDot} style={{ background: environment.color }} />
              {environment.name}
            </span>
            {environment.values.map((value, index) => (
              <span className={styles.cellLine} key={flags[index]}>
                <span className={styles.muted}>{flags[index]}</span>
                <span className={value.startsWith("On") ? styles.accent : styles.muted}>{value}</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function KeysScreen() {
  return (
    <div className={styles.screen}>
      <h3 className={styles.title}>Access keys</h3>
      <ul className={styles.list}>
        <li className={styles.item}>
          <span className={styles.mono}>API server</span>
          <span className={`${styles.mono} ${styles.muted}`}>ofk_a3Gy••••••••••••</span>
        </li>
        <li className={styles.item}>
          <span className={styles.mono}>Worker</span>
          <span className={`${styles.chip}`}>Last used Nov 18</span>
        </li>
      </ul>
      <pre className={styles.code}>
        <span className={styles.accent}>GET</span> /api/sdk/v1/flags{"\n"}Authorization: Bearer ofk_••••{"\n\n"}200 OK{"\n"}
        {`{ "flags": [ { "key": "new-checkout", "enabled": true, … } ] }`}
      </pre>
    </div>
  );
}

function AuditScreen() {
  const events = [
    { who: "alex@company.com", what: "Rollout for new-checkout raised to 50%", when: "2 min ago" },
    { who: "sam@company.com", what: "Flag beta-onboarding created", when: "1 hour ago" },
    { who: "alex@company.com", what: "Access key API server created", when: "Yesterday" },
    { who: "sam@company.com", what: "Environment Staging renamed", when: "2 days ago" },
  ];
  return (
    <div className={styles.screen}>
      <h3 className={styles.title}>Audit log</h3>
      <p className={styles.sub}>Who did what, and when</p>
      <ul className={styles.list}>
        {events.map((event) => (
          <li className={styles.item} key={event.what}>
            <span className={styles.itemLeft} style={{ flexDirection: "column", alignItems: "flex-start", gap: "0.125rem" }}>
              <span>{event.what}</span>
              <span className={styles.muted}>{event.who}</span>
            </span>
            <span className={`${styles.chip}`}>{event.when}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const screens: Record<VisualKind, { title: string; node: React.ReactNode }> = {
  flags: { title: "Flags", node: <FlagsScreen /> },
  rollout: { title: "Targeting", node: <RolloutScreen /> },
  environments: { title: "Environments", node: <EnvironmentsScreen /> },
  keys: { title: "Access keys", node: <KeysScreen /> },
  audit: { title: "Audit log", node: <AuditScreen /> },
};

/** A made-up screen for one capability, shown in a window frame. All names and numbers are sample data. */
export function FeatureVisual({ kind }: { kind: VisualKind }) {
  const screen = screens[kind];
  return <ProductMockup title={`offlineflag / ${screen.title.toLowerCase()}`}>{screen.node}</ProductMockup>;
}
