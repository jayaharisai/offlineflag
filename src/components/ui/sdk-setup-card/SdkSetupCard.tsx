import Image from "next/image";
import type { MouseEventHandler } from "react";
import { SecondaryButton } from "../secondary-button";
import { Typography } from "../typography";
import styles from "./SdkSetupCard.module.css";

export type SdkSetupCardProps = {
  title?: string;
  description?: string;
  buttonLabel?: string;
  iconSrc?: string;
  onSetup?: MouseEventHandler<HTMLButtonElement>;
};

export function SdkSetupCard({
  title = "SDK not connected",
  description = "Connect your SDK to start evaluating flags and see real-time data.",
  buttonLabel = "Setup SDK",
  iconSrc = "/icons/connectSDK.svg",
  onSetup,
}: SdkSetupCardProps) {
  return (
    <section className={styles.card} aria-label="SDK setup">
      <Image
        className={styles.icon}
        src={iconSrc}
        alt=""
        width={31}
        height={22}
        aria-hidden="true"
      />
      <div className={styles.copy}>
        <Typography as="h2" variant="text" className={styles.title}>
          {title}
        </Typography>
        <Typography as="p" variant="description" className={styles.description}>
          {description}
        </Typography>
      </div>
      <SecondaryButton className={styles.button} onClick={onSetup}>
        {buttonLabel}
      </SecondaryButton>
    </section>
  );
}
