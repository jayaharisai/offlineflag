"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { CodeBlock } from "@/components/ui/code-block";
import { DropDown } from "@/components/ui/drop-down";
import { FilterChips } from "@/components/ui/filter-chips";
import { SecondaryButton } from "@/components/ui/secondary-button";
import { Steps, type StepItem } from "@/components/ui/steps";
import { Typography, typographyClasses } from "@/components/ui/typography";
import { sdkCategories, sdkGuides, type SdkCategory } from "./sdk-guides";
import styles from "./SdkSetup.module.css";

export type SdkSetupProps = {
  projectName: string;
  environments: { key: string; label: string }[];
  /** How many access keys the project has. */
  accessKeyCount: number;
  /** When an SDK last used one of the project's keys (ISO, UTC), and which key; null if never. */
  lastUsed: { at: string; keyName: string } | null;
};

const REFRESH_WHILE_WAITING_MS = 8_000;

// A fixed locale and zone so the server and the browser print the same time.
const timeFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });

const subscribeToNothing = () => () => {};

/** The address this page is served from, so the code samples point at the right server. */
function useOrigin() {
  return useSyncExternalStore(subscribeToNothing, () => window.location.origin, () => "https://your-offlineflag-host");
}

function StepButtons({ onBack, onNext, nextLabel = "Next →" }: { onBack?: () => void; onNext: () => void; nextLabel?: string }) {
  return (
    <div className={styles.buttons}>
      <SecondaryButton onClick={onNext}>{nextLabel}</SecondaryButton>
      {onBack ? (
        <button className={`${styles.back} ${typographyClasses.buttonText}`} onClick={onBack} type="button">
          Back
        </button>
      ) : null}
    </div>
  );
}

/** The status box at the top: whether any SDK has used one of this project's access keys yet. */
function ConnectionBanner({ accessKeyCount, lastUsed }: Pick<SdkSetupProps, "accessKeyCount" | "lastUsed">) {
  const state = lastUsed ? "connected" : accessKeyCount === 0 ? "nokey" : "waiting";
  const title = {
    connected: "Connected",
    waiting: "Waiting for your first request...",
    nokey: "No access key yet",
  }[state];
  const text = {
    connected: `Your app last read its flags on ${lastUsed ? timeFormat.format(new Date(lastUsed.at)) : ""} UTC using the key “${lastUsed?.keyName}”.`,
    waiting: "Run your app with the code below. This page checks again by itself, and a request can take up to a minute to show.",
    nokey: "Create an access key first (step 2). Your app needs it to read flags.",
  }[state];

  return (
    <section aria-live="polite" className={styles.banner} role="status">
      <span aria-hidden="true" className={`${styles.dot} ${styles[state]}`} />
      <div>
        <Typography as="p" className={styles.bannerTitle} variant="buttonText">
          {title}
        </Typography>
        <Typography as="p" className={styles.bannerText} variant="description">
          {text}
        </Typography>
      </div>
    </section>
  );
}

/** The guided setup: pick a language, create a key, install, initialize, and check the connection. */
export function SdkSetup({ accessKeyCount, environments, lastUsed, projectName }: SdkSetupProps) {
  const router = useRouter();
  const origin = useOrigin();
  const [step, setStep] = useState(0);
  const [category, setCategory] = useState<"all" | SdkCategory>("all");
  const [sdkId, setSdkId] = useState(sdkGuides[0].id);
  const [chosenEnvironment, setChosenEnvironment] = useState(environments[0]?.key ?? "production");

  const guide = sdkGuides.find((candidate) => candidate.id === sdkId) ?? sdkGuides[0];
  const visibleGuides = category === "all" ? sdkGuides : sdkGuides.filter((candidate) => candidate.category === category);
  const environmentKey = environments.some((environment) => environment.key === chosenEnvironment)
    ? chosenEnvironment
    : (environments[0]?.key ?? "production");

  // While waiting, look again every few seconds so the box turns green by itself.
  const connected = lastUsed !== null;
  useEffect(() => {
    if (connected) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, REFRESH_WHILE_WAITING_MS);
    return () => window.clearInterval(timer);
  }, [connected, router]);

  const status = (index: number): StepItem["status"] => (index < step ? "done" : index === step ? "active" : "locked");
  const goTo = (index: number) => () => setStep(index);

  const steps: StepItem[] = [
    {
      id: "choose",
      title: "Choose your SDK",
      status: status(0),
      onSelect: goTo(0),
      summary: <Typography as="p" variant="description">{guide.name}</Typography>,
      children: (
        <>
          <Typography as="p" variant="description">
            Pick the language or framework your application uses. Offlineflag serves your flags over a
            simple HTTP API, and each guide gives you a short helper written for that stack.
          </Typography>
          <FilterChips
            activeId={category}
            ariaLabel="Filter by kind of app"
            chips={sdkCategories.map((chip) => ({
              ...chip,
              count: chip.id === "all" ? sdkGuides.length : sdkGuides.filter((candidate) => candidate.category === chip.id).length,
            }))}
            onChange={(id) => setCategory(id as "all" | SdkCategory)}
          />
          <div className={styles.grid}>
            {visibleGuides.map((candidate) => (
              <button
                aria-pressed={candidate.id === sdkId}
                className={`${styles.card} ${candidate.id === sdkId ? styles.selected : ""}`}
                key={candidate.id}
                onClick={() => setSdkId(candidate.id)}
                type="button"
              >
                <span aria-hidden="true" className={styles.badge} style={{ backgroundColor: candidate.color }}>
                  {candidate.initials}
                </span>
                <Typography as="span" variant="text">
                  {candidate.name}
                </Typography>
              </button>
            ))}
          </div>
          <StepButtons onNext={goTo(1)} />
        </>
      ),
    },
    {
      id: "key",
      title: "Create an access key",
      status: status(1),
      onSelect: goTo(1),
      summary: (
        <Typography as="p" variant="description">
          {accessKeyCount === 0 ? "No access key yet" : `${accessKeyCount} access ${accessKeyCount === 1 ? "key" : "keys"} in ${projectName}`}
        </Typography>
      ),
      children: (
        <>
          <Typography as="p" variant="description">
            Your app proves who it is with an access key. Keys belong to a project, and a key is shown
            only once when it is created, so copy it straight into your server&apos;s settings.
          </Typography>
          <Typography as="p" variant="text">
            {accessKeyCount === 0
              ? `${projectName} has no access key yet.`
              : `${projectName} has ${accessKeyCount} access ${accessKeyCount === 1 ? "key" : "keys"}.`}{" "}
            <Link className={typographyClasses.linkText} href="/dashboard/settings?tab=access-keys">
              Open Settings → Access keys
            </Link>
          </Typography>
          <StepButtons onBack={goTo(0)} onNext={goTo(2)} />
        </>
      ),
    },
    {
      id: "install",
      title: "Install the package",
      status: status(2),
      onSelect: goTo(2),
      summary: <Typography as="p" variant="description">{guide.install.text}</Typography>,
      children: (
        <>
          <Typography as="p" variant="text">
            {guide.install.text}
          </Typography>
          {guide.install.command ? <CodeBlock code={guide.install.command} label="Terminal" /> : null}
          <StepButtons onBack={goTo(1)} onNext={goTo(3)} />
        </>
      ),
    },
    {
      id: "initialize",
      title: "Initialize and use the flags",
      status: status(3),
      onSelect: goTo(3),
      summary: <Typography as="p" variant="description">{environmentKey} environment</Typography>,
      children: (
        <>
          <Typography as="p" variant="description">
            Save the access key in an environment variable named <strong>OFFLINEFLAG_ACCESS_KEY</strong>{" "}
            on your server, then add this file to your project.
          </Typography>
          {environments.length > 0 ? (
            <DropDown
              label="Environment the code should read"
              onChange={setChosenEnvironment}
              options={environments.map((environment) => ({ value: environment.key, label: environment.label }))}
              value={environmentKey}
              width="16rem"
            />
          ) : (
            <Typography as="p" variant="description">
              {projectName} has no environments yet, so the code below uses “production”.{" "}
              <Link className={typographyClasses.linkText} href="/dashboard/settings?tab=environments">
                Create an environment
              </Link>
            </Typography>
          )}
          <CodeBlock code={guide.code({ baseUrl: origin, environmentKey })} label={guide.fileLabel} />
          {guide.note ? (
            <Typography as="p" className={styles.note} variant="description">
              {guide.note}
            </Typography>
          ) : null}
          <StepButtons onBack={goTo(2)} onNext={goTo(4)} />
        </>
      ),
    },
    {
      id: "verify",
      title: "Check the connection",
      status: status(4),
      onSelect: goTo(4),
      children: (
        <>
          <Typography as="p" variant="description">
            Run your app, or send this test request from a terminal. When Offlineflag receives it, the
            box at the top of this page turns green.
          </Typography>
          <CodeBlock
            code={`curl ${origin}/api/sdk/v1/flags \\\n  -H "Authorization: Bearer $OFFLINEFLAG_ACCESS_KEY"`}
            label="Test request"
          />
          <Typography as="p" variant="text">
            {connected ? "You are connected. " : "Still waiting? "}
            <Link className={typographyClasses.linkText} href="/dashboard/help#faq">
              Read the troubleshooting guide
            </Link>
            {" or go back to your "}
            <Link className={typographyClasses.linkText} href="/dashboard/flags">
              flags
            </Link>
            .
          </Typography>
          <StepButtons nextLabel="Start over" onBack={goTo(3)} onNext={goTo(0)} />
        </>
      ),
    },
  ];

  return (
    <div className={styles.setup}>
      <ConnectionBanner accessKeyCount={accessKeyCount} lastUsed={lastUsed} />
      <Steps ariaLabel="SDK setup steps" steps={steps} />
    </div>
  );
}
