import Image from "next/image";
import Link from "next/link";
import { getDashboardTransitionType } from "@/features/dashboard/navigation-transition";
import { Avatar, type AvatarId } from "../avatar";
import { Typography } from "../typography";
import styles from "./UserCard.module.css";

export type UserCardProps = {
  /** The avatar picked in Settings → Profile (the name's first letter by default). */
  avatar?: AvatarId;
  currentPageId?: string;
  name: string;
  role: string;
};

/** A compact row at the foot of the sidebar: avatar, name and role, then Settings and Help. */
export function UserCard({
  avatar = "initial",
  currentPageId = "flags",
  name,
  role,
}: UserCardProps) {
  return (
    <section aria-label="User profile" className={styles.card}>
      <Avatar avatar={avatar} name={name} />
      <div className={styles.details}>
        <Typography as="span" className={styles.name} variant="text">
          {name}
        </Typography>
        <Typography as="span" className={styles.role} variant="description2">
          {role}
        </Typography>
      </div>
      <div className={styles.settingsActions}>
        <Link
          aria-label="Settings"
          className={styles.settingsButton}
          href="/dashboard/settings"
          transitionTypes={[getDashboardTransitionType(currentPageId, "settings")]}
        >
          <Image
            alt=""
            aria-hidden="true"
            className={styles.settingsIcon}
            height={20}
            src="/icons/settings.svg"
            width={20}
          />
        </Link>
        <Link
          aria-label="Help and documentation"
          className={styles.settingsButton}
          href="/dashboard/help"
          transitionTypes={[getDashboardTransitionType(currentPageId, "help")]}
        >
          <Image
            alt=""
            aria-hidden="true"
            className={styles.settingsIcon}
            height={20}
            src="/icons/help.svg"
            width={20}
          />
        </Link>
      </div>
    </section>
  );
}
