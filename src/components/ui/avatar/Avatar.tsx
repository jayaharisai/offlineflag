import styles from "./Avatar.module.css";

/** The avatars a user can pick. `initial` (the first letter of the name) is the default. */
export const avatarIds = ["initial", "spark", "bot", "flag"] as const;
export type AvatarId = (typeof avatarIds)[number];

export const avatarLabels: Record<AvatarId, string> = {
  initial: "Initial",
  spark: "Spark",
  bot: "Bot",
  flag: "Flag",
};

export function isAvatarId(value: unknown): value is AvatarId {
  return typeof value === "string" && (avatarIds as readonly string[]).includes(value);
}

export type AvatarProps = {
  avatar: AvatarId;
  /** Used for the `initial` avatar. */
  name: string;
  /** Width and height in pixels. */
  size?: number;
};

/** A lime blob with a sprout that sways; it blinks now and then. */
function Spark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 40">
      <rect fill="#0c0c0c" height="40" rx="20" width="40" />
      <g className={styles.sway}>
        <path d="M20 12c0-4 2-6 5-7-1 3-2 5-5 7Z" fill="#8fb300" />
        <path d="M20 13v-3" stroke="#8fb300" strokeLinecap="round" strokeWidth="1.6" />
      </g>
      <ellipse cx="20" cy="24" fill="#d4ff2e" rx="12" ry="11" />
      <g className={styles.blink}>
        <circle cx="16" cy="23" fill="#0c0c0c" r="1.8" />
        <circle cx="24" cy="23" fill="#0c0c0c" r="1.8" />
      </g>
      <path d="M17 28c1.8 1.6 4.2 1.6 6 0" fill="none" stroke="#0c0c0c" strokeLinecap="round" strokeWidth="1.6" />
    </svg>
  );
}

/** A blue robot with lime eyes that blink and an antenna light that pulses. */
function Bot() {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 40">
      <rect fill="#0c0c0c" height="40" rx="20" width="40" />
      <path d="M20 9v4" stroke="#8cc2ff" strokeLinecap="round" strokeWidth="1.6" />
      <circle className={styles.pulse} cx="20" cy="8" fill="#d4ff2e" r="2" />
      <rect fill="#2878f5" height="18" rx="6" width="22" x="9" y="13" />
      <rect fill="#0c0c0c" height="7" rx="3.5" width="16" x="12" y="17" />
      <g className={styles.blink}>
        <rect fill="#d4ff2e" height="3" rx="1.5" width="3" x="15" y="19" />
        <rect fill="#d4ff2e" height="3" rx="1.5" width="3" x="22" y="19" />
      </g>
      <path d="M17 27.5h6" stroke="#8cc2ff" strokeLinecap="round" strokeWidth="1.6" />
    </svg>
  );
}

/** The Offlineflag mascot: a flag with a face that waves on its pole. */
function Flag() {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 40">
      <rect fill="#0c0c0c" height="40" rx="20" width="40" />
      <path d="M12 9v23" stroke="#ffffff" strokeLinecap="round" strokeWidth="2" />
      <g className={styles.wave}>
        <path d="M13 10h15c1.5 0 2.2 1.7 1.2 2.8L27 15.5l2.2 2.7c1 1.1.3 2.8-1.2 2.8H13Z" fill="#d4ff2e" />
        <path d="M13 19h16.5c-.3.9-1 2-1.5 2H13Z" fill="#5aa2ff" />
        <g className={styles.blink}>
          <circle cx="18" cy="14.5" fill="#0c0c0c" r="1.3" />
          <circle cx="22.5" cy="14.5" fill="#0c0c0c" r="1.3" />
        </g>
        <path d="M18.3 17.6c1.2.9 2.8.9 4 0" fill="none" stroke="#0c0c0c" strokeLinecap="round" strokeWidth="1.2" />
      </g>
    </svg>
  );
}

const characters = { spark: Spark, bot: Bot, flag: Flag };

/**
 * The user's picture: the first letter of their name, or one of three small animated characters.
 * Decorative (the name is always shown next to it); motion stops under reduced motion.
 */
export function Avatar({ avatar, name, size = 36 }: AvatarProps) {
  const Character = avatar === "initial" ? null : characters[avatar];
  return (
    <span aria-hidden="true" className={styles.avatar} style={{ width: size, height: size, fontSize: size * 0.42 }}>
      {Character ? <Character /> : name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}
