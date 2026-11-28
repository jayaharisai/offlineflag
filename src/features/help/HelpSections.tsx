import Link from "next/link";
import type { ReactNode } from "react";
import { CodeBlock } from "@/components/ui/code-block";
import { Steps, type StepItem } from "@/components/ui/steps";
import { Typography, typographyClasses } from "@/components/ui/typography";
import { sdkGuides } from "@/features/sdk/sdk-guides";
import styles from "./HelpPage.module.css";

const link = (href: string, text: string) => (
  <Link className={typographyClasses.linkText} href={href}>
    {text}
  </Link>
);

function Section({ id, title, intro, children }: { id: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`${id}-title`} className={styles.section} data-help-section={id} id={id}>
      <Typography as="h2" className={styles.sectionTitle} variant="title">
        <span id={`${id}-title`}>{title}</span>
      </Typography>
      {intro ? (
        <Typography as="p" className={styles.sectionIntro} variant="description">
          {intro}
        </Typography>
      ) : null}
      {children}
    </section>
  );
}

function Callout({ children }: { children: ReactNode }) {
  return (
    <Typography as="p" className={styles.callout} variant="text">
      {children}
    </Typography>
  );
}

function CardGrid({ children }: { children: ReactNode }) {
  return <div className={styles.cardGrid}>{children}</div>;
}

function InfoCard({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <article className={styles.infoCard} id={id}>
      <Typography as="h3" variant="buttonText">
        {title}
      </Typography>
      <Typography as="p" className={styles.cardText} variant="description">
        {children}
      </Typography>
    </article>
  );
}

/** A collapsible answer or guide. The page opens it when a search result or link points at it. */
function Disclosure({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <details className={styles.disclosure} id={id}>
      <summary className={styles.disclosureSummary}>
        <Typography as="span" variant="buttonText">
          {title}
        </Typography>
      </summary>
      <div className={styles.disclosureBody}>{children}</div>
    </details>
  );
}

function Paragraph({ children }: { children: ReactNode }) {
  return (
    <Typography as="p" className={styles.paragraph} variant="text">
      {children}
    </Typography>
  );
}

function List({ items }: { items: ReactNode[] }) {
  return (
    <ul className={styles.list}>
      {items.map((item, index) => (
        <li key={index}>
          <Typography as="span" variant="text">
            {item}
          </Typography>
        </li>
      ))}
    </ul>
  );
}

/** Boxes showing how the pieces nest: account, project, then what a project holds. */
function Hierarchy() {
  const box = (label: string, hint: string) => (
    <div className={styles.hierarchyBox}>
      <Typography as="span" variant="buttonText">
        {label}
      </Typography>
      <Typography as="span" variant="description2">
        {hint}
      </Typography>
    </div>
  );
  return (
    <figure aria-label="How accounts, projects, environments, flags and access keys fit together" className={styles.hierarchy}>
      {box("Account", "your company or team")}
      <span aria-hidden="true" className={styles.arrow}>→</span>
      {box("Project", "one product or app")}
      <span aria-hidden="true" className={styles.arrow}>→</span>
      <div className={styles.hierarchyGroup}>
        {box("Environments", "development, staging, production")}
        {box("Flags", "the switches in your code")}
        {box("Access keys", "how your app reads them")}
      </div>
    </figure>
  );
}

export function Overview() {
  return (
    <Section id="overview" title="What is Offlineflag?">
      <Paragraph>
        Offlineflag is a feature flag platform. A <strong>feature flag</strong> is a switch in your code: it lets you turn a
        feature on or off, or show it to only some of your users, without releasing new code. You keep all the switches here,
        and your apps read them whenever they need an answer.
      </Paragraph>
      <Hierarchy />
      <Paragraph>With Offlineflag you can:</Paragraph>
      <List
        items={[
          "create flags that give true/false, text, number or JSON values",
          "set each flag separately for every environment, such as development and production",
          "roll a feature out to a percentage of your users, or to specific users with rules",
          "review every change before it goes live, and release to everyone in one click",
          "see who changed what, and when, in the audit log",
        ]}
      />
    </Section>
  );
}

export function Why() {
  return (
    <Section id="why" intro="The same idea helps in six everyday situations." title="Why use feature flags">
      <CardGrid>
        <InfoCard title="Release without fear">Ship new code switched off, then turn it on when you are ready. Deploying and releasing become two separate steps.</InfoCard>
        <InfoCard title="Roll back in seconds">If something goes wrong, turn the flag off. There is no new deploy to wait for.</InfoCard>
        <InfoCard title="Roll out gradually">Give a feature to 5% of users, then 25%, then everyone, and stop whenever you see a problem.</InfoCard>
        <InfoCard title="Target the right users">Show a feature only to beta testers, one country, or a paying plan, using rules.</InfoCard>
        <InfoCard title="One place for every stage">Keep development, staging and production settings side by side instead of in scattered config files.</InfoCard>
        <InfoCard title="A clear history">The audit log records each change, so you can answer who turned that on and when.</InfoCard>
      </CardGrid>
    </Section>
  );
}

export function GetStarted() {
  const step = (id: string, title: string, body: ReactNode): StepItem => ({ id, title, status: "active", children: body });
  const steps: StepItem[] = [
    step("step-account", "Create an account", <Paragraph>An account is your company or team. Open {link("/dashboard/settings?tab=accounts", "Settings → Accounts")} and choose <strong>Create account</strong>.</Paragraph>),
    step("step-project", "Create a project", <Paragraph>A project is one product or app. Open {link("/dashboard/settings?tab=projects", "Settings → Projects")} and choose <strong>Create project</strong>. Then pick it in the sidebar.</Paragraph>),
    step("step-environment", "Add environments", <Paragraph>Open {link("/dashboard/settings?tab=environments", "Settings → Environments")} and add the stages you use, such as Development, Staging and Production.</Paragraph>),
    step("step-flag", "Create a flag", <Paragraph>Go to {link("/dashboard/flags", "Flags")} and choose <strong>Create Flag</strong>. Give it a name, a key (made from the name, and fixed once created) and the kind of value it gives.</Paragraph>),
    step("step-turn-on", "Turn it on", <Paragraph>Open the flag, then in the side panel choose <strong>Controls</strong> and switch the status on. In the <strong>Targeting</strong> tab pick an environment, switch it on, set the rollout and choose <strong>Review &amp; Save</strong>.</Paragraph>),
    step("step-key", "Create an access key", <Paragraph>Open {link("/dashboard/settings?tab=access-keys", "Settings → Access keys")} and choose <strong>Create access key</strong>. The key is shown only once, so copy it into your server&apos;s settings straight away.</Paragraph>),
    step("step-app", "Read the flags in your app", <Paragraph>Follow the {link("/dashboard/sdk-integration", "SDK & Integration")} guide for your language, or see <a className={typographyClasses.linkText} href="#sdk">Use flags in your app</a> below.</Paragraph>),
  ];
  return (
    <Section id="get-started" intro="Seven steps from nothing to a working flag." title="Get started">
      <Steps ariaLabel="Getting started steps" steps={steps} />
    </Section>
  );
}

const concepts: { id: string; title: string; body: string }[] = [
  { id: "concept-account", title: "Account", body: "Your company or team. It holds your projects." },
  { id: "concept-project", title: "Project", body: "One product or app. It holds environments, flags and access keys." },
  { id: "concept-environment", title: "Environment", body: "A stage of a project. A flag can be on in staging and off in production." },
  { id: "concept-flag", title: "Flag", body: "A switch in your code, with a unique key, a name and the values it can give." },
  { id: "concept-variation", title: "Variation", body: "A value a flag can serve: true or false, a piece of text, a number, or JSON." },
  { id: "concept-status", title: "Status", body: "The master switch of a flag. When it is off, the flag is off in every environment." },
  { id: "concept-rollout", title: "Rollout percentage", body: "The share of users who get the new value in an environment, from 0% to 100%. Half of your users at 50%." },
  { id: "concept-rule", title: "Targeting rule", body: "Chooses specific users by an attribute, such as country is IN, and says which value they get. Rules are checked in order." },
  { id: "concept-key", title: "Access key", body: "The secret your app uses to read a project's flags. Only its first characters are kept for display; the key itself is never stored." },
  { id: "concept-audit", title: "Audit log", body: "A list of changes: who did what, and when." },
];

export function Concepts() {
  return (
    <Section id="concepts" intro="The ten words you will meet in the app." title="Core concepts">
      <CardGrid>
        {concepts.map((concept) => (
          <InfoCard id={concept.id} key={concept.id} title={concept.title}>
            {concept.body}
          </InfoCard>
        ))}
      </CardGrid>
    </Section>
  );
}

export function Features() {
  return (
    <Section id="features" intro="What each part of the app does and where to find it." title="Features">
      <CardGrid>
        <InfoCard id="feature-list" title="The flags list">
          Search by name, key, description, tag or maintainer, page through your flags, and use the + button to show the environments you care about. Your choice is remembered for each project. {link("/dashboard/flags", "Open Flags")}
        </InfoCard>
        <InfoCard id="feature-details" title="Flag details and controls">
          The side panel has Details and Controls. In Controls you can edit the name, description, tags and maintainer (changes save by themselves), switch the status, or delete the flag.
        </InfoCard>
        <InfoCard id="feature-targeting" title="Targeting, Review & Save and Release">
          For each environment set the status, the rollout percentage and rules. Review &amp; Save lists exactly what will change before it is saved. Release turns an environment fully on after a confirm.
        </InfoCard>
        <InfoCard id="feature-keys" title="Access keys">
          Create keys per project, see when each one was last used, edit their name, or delete them. {link("/dashboard/settings?tab=access-keys", "Open access keys")}
        </InfoCard>
        <InfoCard id="feature-audit" title="Audit log">
          Every sign-in, create, edit and delete is recorded. Search it by person, action or item. {link("/dashboard/settings?tab=audit-log", "Open the audit log")}
        </InfoCard>
        <InfoCard id="feature-safe" title="Safe deleting">
          Deleting asks you to type the name, then confirm. An account, project or environment that still holds other things cannot be deleted until they are removed.
        </InfoCard>
      </CardGrid>
    </Section>
  );
}

export function Guides() {
  return (
    <Section id="guides" intro="Short recipes for common jobs. Open one to read the steps." title="How-to guides">
      <div className={styles.disclosures}>
        <Disclosure id="guide-gradual" title="Roll out a feature gradually">
          <List
            items={[
              "Open the flag, go to Targeting and pick the environment (start with staging, then production).",
              "Switch the environment on and type a small rollout, for example 5.",
              "Choose Review & Save, check the list of changes and save.",
              "Watch your app. If it looks healthy, raise the percentage to 25, 50 and then 100, saving each time.",
            ]}
          />
          <Callout>The same user always lands on the same side, so raising 5% to 25% keeps the first 5% and adds more people.</Callout>
        </Disclosure>
        <Disclosure id="guide-rules" title="Show a feature to certain users only">
          <List
            items={[
              "In Targeting, choose View targeting rules, then + Add rule.",
              "Type the attribute your app sends (for example country), choose an operator such as is one of, and list the values (IN, US).",
              "Choose the value those users get, then save with Review & Save.",
            ]}
          />
          <Callout>The attribute name must match what your app sends for the user. Rules are checked top to bottom and the first match wins.</Callout>
        </Disclosure>
        <Disclosure id="guide-release" title="Release to everyone">
          <Paragraph>In Targeting choose <strong>Release</strong> and confirm. The environment is turned on at 100% straight away. Your rules stay as they are.</Paragraph>
        </Disclosure>
        <Disclosure id="guide-rollback" title="Roll back a problem">
          <Paragraph>Switch the environment off in Targeting and save, or switch the flag&apos;s status off in Controls to turn it off everywhere. Your apps pick up the change the next time they read their flags.</Paragraph>
        </Disclosure>
        <Disclosure id="guide-tags" title="Organise flags with tags">
          <Paragraph>Open a flag, choose Controls and add tags such as <em>checkout</em> or <em>beta</em> (press Enter after each). The flags search finds flags by tag.</Paragraph>
        </Disclosure>
        <Disclosure id="guide-rotate" title="Replace an access key">
          <List
            items={[
              "Create a new access key and copy it.",
              "Put it in your server's settings and restart or redeploy the app.",
              "Check the old key's Last used date stops changing, then delete the old key.",
            ]}
          />
        </Disclosure>
        <Disclosure id="guide-audit" title="Find out who changed something">
          <Paragraph>Open {link("/dashboard/settings?tab=audit-log", "Settings → Audit log")} and type a name, an action such as <em>deleted</em>, or a person in the search box.</Paragraph>
        </Disclosure>
      </div>
    </Section>
  );
}

const helperExample = `import { createHash } from "node:crypto";

// Decides a true/false flag for one user, for example { id: "u_1842", country: "IN" }.
export function isOn(flags, flagKey, environmentKey, user) {
  const flag = flags[flagKey];
  const state = flag?.environments[environmentKey];
  if (!flag?.enabled || !state?.enabled) return false;       // 1. flag or environment off

  const rule = state.rules.find((r) => matches(r, user));    // 2. first matching rule wins
  if (rule) return rule.serve === "true";

  const hash = createHash("sha256").update(\`\${flagKey}:\${user.id}\`).digest();
  return hash.readUInt32BE(0) % 100 < state.percentage;      // 3. the rollout percentage
}`;

const responseExample = `{
  "flags": [
    {
      "key": "new-checkout",
      "variant": "boolean",
      "variations": [],
      "enabled": true,
      "environments": {
        "production": {
          "enabled": true,
          "percentage": 25,
          "rules": [
            { "id": "…", "attribute": "country", "operator": "one_of", "values": ["IN", "US"], "serve": "true" }
          ]
        }
      }
    }
  ]
}`;

export function UseInApp() {
  return (
    <Section id="sdk" intro="Your app reads its flags over HTTP with an access key." title="Use flags in your app">
      <Paragraph>
        Ready-made helpers for {sdkGuides.length} languages and frameworks are in the {link("/dashboard/sdk-integration", "SDK & Integration")} guide. The
        details below are what every helper does.
      </Paragraph>
      <div id="sdk-request" className={styles.block}>
        <Typography as="h3" variant="buttonText">The API request</Typography>
        <CodeBlock
          code={`curl https://YOUR-OFFLINEFLAG-HOST/api/sdk/v1/flags \\\n  -H "Authorization: Bearer ofk_your_access_key"`}
          label="Request"
        />
        <Typography as="p" className={styles.paragraph} variant="description">
          You get every flag of the key&apos;s project. A wrong or missing key gets 401, and too many requests get 429.
        </Typography>
        <CodeBlock code={responseExample} label="Response" />
      </div>
      <div id="sdk-decision" className={styles.block}>
        <Typography as="h3" variant="buttonText">How a flag is decided</Typography>
        <List
          items={[
            "If the flag's status or the environment is off, the answer is the off value (false for a true/false flag).",
            "Otherwise the rules are checked from top to bottom, and the first rule that matches the user gives its value.",
            "If no rule matches, the user's bucket decides: take the first 4 bytes of SHA-256 of \"flagKey:userId\", read them as a number and divide by 100, keeping the remainder (0 to 99). If that is below the rollout percentage the user gets the on value.",
          ]}
        />
        <Callout>You never send a list of users to Offlineflag. Your app passes the current user&apos;s id and attributes each time it checks a flag.</Callout>
      </div>
      <div id="sdk-example" className={styles.block}>
        <Typography as="h3" variant="buttonText">A ready-made helper</Typography>
        <CodeBlock code={helperExample} label="JavaScript" />
      </div>
    </Section>
  );
}

const faq: { id: string; question: string; answer: ReactNode }[] = [
  { id: "faq-create-flag", question: "Create Flag is greyed out", answer: <>It needs an account and a project. Create them in {link("/dashboard/settings?tab=accounts", "Settings")} and pick the project in the sidebar.</> },
  { id: "faq-targeting-off", question: "The Targeting tab says the flag is off", answer: <>The flag&apos;s status is off. Open the side panel, choose Controls and switch the status on.</> },
  { id: "faq-lost-key", question: "I lost my access key", answer: <>A key can only be seen when it is created. Create a new one in {link("/dashboard/settings?tab=access-keys", "Access keys")}, update your app, and delete the old one.</> },
  { id: "faq-delete", question: "I cannot delete an account or project", answer: <>Delete what is inside first. A project holds flags, environments and access keys; an account holds projects. The message names what is left.</> },
  { id: "faq-columns", question: "My flags list has no environment columns", answer: <>Use the + button at the end of the table header to add the environments you want to see. They are remembered for each project.</> },
  { id: "faq-limits", question: "I see “Too many requests” or “Too many sign-in attempts”", answer: <>The service limits how fast things can be done to protect it. Wait the time shown and try again. Five failed sign-ins lock sign-in for 15 minutes.</> },
  { id: "faq-password", question: "How do I change my password or email?", answer: <>In this version sign-in is set in the server&apos;s settings by whoever runs Offlineflag, so it cannot be changed in the app. You can change your username and organization name in {link("/dashboard/settings?tab=profile", "Profile")}.</> },
];

export function Faq() {
  return (
    <Section id="faq" intro="Quick answers to the questions people ask most." title="Troubleshooting">
      <div className={styles.disclosures}>
        {faq.map((item) => (
          <Disclosure id={item.id} key={item.id} title={item.question}>
            <Paragraph>{item.answer}</Paragraph>
          </Disclosure>
        ))}
      </div>
    </Section>
  );
}
