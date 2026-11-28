"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SearchBar } from "@/components/ui/search-bar";
import { Typography, typographyClasses } from "@/components/ui/typography";
import { Concepts, Faq, Features, GetStarted, Guides, Overview, UseInApp, Why } from "./HelpSections";
import { helpSections, helpTopics, sectionLabel } from "./help-topics";
import styles from "./HelpPage.module.css";

const quickLinks = [
  { href: "#get-started", label: "Start here", title: "Get started", text: "Create your first flag in seven short steps." },
  { href: "#concepts", label: "Learn", title: "Core concepts", text: "Accounts, projects, environments, flags and rules." },
  { href: "#guides", label: "Do", title: "Roll out safely", text: "Percentage rollouts, rules, release and rollback." },
  { href: "/dashboard/sdk-integration", label: "Build", title: "Use flags in your app", text: "Set up your language in a few minutes." },
];

/** Every word typed must appear in a topic's title, summary or keywords. */
function searchTopics(query: string) {
  const words = query.toLowerCase().split(/\s+/u).filter(Boolean);
  if (words.length === 0) return [];
  return helpTopics.filter((topic) => {
    const text = `${topic.title} ${topic.summary} ${topic.keywords}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
}

/** Opens the guide or answer a link or search result points at, because closed ones would hide it. */
function useOpenTargetDisclosure() {
  useEffect(() => {
    const open = () => {
      const target = document.getElementById(window.location.hash.slice(1));
      if (target instanceof HTMLDetailsElement) target.open = true;
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);
}

/** Tracks which section is on screen, for the highlight in the "On this page" list. */
function useActiveSection() {
  const [activeId, setActiveId] = useState<string>(helpSections[0].id);

  useEffect(() => {
    const elements = [...document.querySelectorAll<HTMLElement>("[data-help-section]")];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActiveId((visible.target as HTMLElement).dataset.helpSection ?? helpSections[0].id);
      },
      { rootMargin: "-10% 0px -70% 0px" },
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return activeId;
}

export function HelpPage() {
  const [query, setQuery] = useState("");
  const activeId = useActiveSection();
  useOpenTargetDisclosure();
  const results = searchTopics(query);
  const searching = query.trim() !== "";

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <Typography as="h1" variant="title">
          Welcome to Offlineflag docs
        </Typography>
        <Typography as="p" className={styles.heroText} variant="description">
          Learn what Offlineflag does, how to get started, and how to roll features out safely.
        </Typography>
        <SearchBar
          aria-label="Search the docs"
          onChange={(event) => setQuery(event.currentTarget.value)}
          placeholder="Search the docs, for example rollout or access key"
          value={query}
          width="100%"
        />
      </header>

      {searching ? (
        <section aria-label="Search results" aria-live="polite" className={styles.results}>
          <Typography as="p" className={styles.resultCount} variant="label">
            {results.length === 0 ? "No topics match" : `${results.length} ${results.length === 1 ? "topic" : "topics"}`}
          </Typography>
          {results.length === 0 ? (
            <Typography as="p" variant="description">
              Try a shorter word, such as “flag”, “key” or “rollout”.
            </Typography>
          ) : (
            <ul className={styles.resultList}>
              {results.map((topic) => (
                <li key={topic.id}>
                  <a className={styles.result} href={`#${topic.id}`} onClick={() => setQuery("")}>
                    <Typography as="span" variant="buttonText">
                      {topic.title}
                    </Typography>
                    <Typography as="span" variant="description2">
                      {sectionLabel(topic.section)}
                    </Typography>
                    <Typography as="span" variant="description">
                      {topic.summary}
                    </Typography>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : (
        <nav aria-label="Quick links" className={styles.quickLinks}>
          {quickLinks.map((item) => {
            const content = (
              <>
                <Typography as="span" variant="label">
                  {item.label}
                </Typography>
                <Typography as="span" variant="heading1">
                  {item.title}
                </Typography>
                <Typography as="span" variant="description">
                  {item.text}
                </Typography>
              </>
            );
            return item.href.startsWith("#") ? (
              <a className={styles.quickCard} href={item.href} key={item.title}>
                {content}
              </a>
            ) : (
              <Link className={styles.quickCard} href={item.href} key={item.title}>
                {content}
              </Link>
            );
          })}
        </nav>
      )}

      <div className={styles.layout}>
        <div className={styles.content}>
          <Overview />
          <Why />
          <GetStarted />
          <Concepts />
          <Features />
          <Guides />
          <UseInApp />
          <Faq />
        </div>
        <aside aria-label="On this page" className={styles.toc}>
          <Typography as="p" className={styles.tocTitle} variant="label">
            On this page
          </Typography>
          <ul className={styles.tocList}>
            {helpSections.map((section) => (
              <li key={section.id}>
                <a
                  aria-current={section.id === activeId ? "location" : undefined}
                  className={`${styles.tocLink} ${typographyClasses.text} ${section.id === activeId ? styles.tocActive : ""}`}
                  href={`#${section.id}`}
                >
                  {section.label}
                </a>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
