import { site } from "../../config/site";
import styles from "./Footer.module.css";

/** Links to the product's social profiles. Only profiles filled in `site.social` appear, so no link goes nowhere. */
export function SocialLinks() {
  if (site.social.length === 0) return null;
  return (
    <ul aria-label="Social media" className={styles.social}>
      {site.social.map((profile) => (
        <li key={profile.href}>
          <a href={profile.href} rel="noopener noreferrer" target="_blank">
            {profile.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
