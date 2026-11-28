"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { saveAvatar, saveProfileDetails } from "@/app/actions/profile";
import { Avatar, avatarIds, avatarLabels, type AvatarId } from "@/components/ui/avatar";
import { useAutosave } from "@/hooks/useAutosave";
import type { Profile } from "@/features/profile/profile-store";
import { PrimaryInput } from "@/components/ui/primary-input";
import { SecondaryButton } from "@/components/ui/secondary-button";
import { useToast } from "@/components/ui/toast";
import { Typography, typographyClasses } from "@/components/ui/typography";
import styles from "./ProfileForm.module.css";

type PasswordStatus = "closed" | "editing" | "saving" | "saved";

const SAVING_MS = 1200;
const SAVED_MS = 1600;
const MIN_PASSWORD_LENGTH = 8;

export function ProfileForm({ email, initialProfile }: { email: string; initialProfile: Profile }) {
  const { showToast } = useToast();
  // Username and organization name save by themselves a moment after typing stops.
  const {
    values: profile,
    setValues: setProfile,
    status: saveStatus,
    statusText,
  } = useAutosave({
    initial: initialProfile,
    save: (values) => saveProfileDetails(values.username, values.organizationName),
  });
  const [avatar, setAvatar] = useState<AvatarId>(initialProfile.avatar);
  const [status, setStatus] = useState<PasswordStatus>("closed");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
    },
    [],
  );

  const closePasswordSection = () => {
    setNewPassword("");
    setConfirmPassword("");
    setStatus("closed");
  };

  const savePassword = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      showToast(`Use at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast("Passwords do not match.");
      return;
    }

    // No password is stored or sent yet; this only previews the save flow.
    setStatus("saving");
    timers.current.push(
      setTimeout(() => {
        setStatus("saved");
        timers.current.push(setTimeout(closePasswordSection, SAVED_MS));
      }, SAVING_MS),
    );
  };

  const busy = status === "saving" || status === "saved";

  // The choice shows at once and saves in the background; if saving fails it switches back.
  const chooseAvatar = async (next: AvatarId) => {
    const previous = avatar;
    setAvatar(next);
    const result = await saveAvatar(next);
    if (result.ok) {
      showToast("Avatar updated.", { variant: "success" });
    } else {
      setAvatar(previous);
      showToast(result.message);
    }
  };

  return (
    <div className={styles.profile}>
      <fieldset className={styles.avatarPicker}>
        <legend className={typographyClasses.label}>Avatar</legend>
        <div className={styles.avatarOptions}>
          {avatarIds.map((id) => (
            <label className={`${styles.avatarOption} ${avatar === id ? styles.avatarSelected : ""}`} key={id}>
              <input
                checked={avatar === id}
                className={styles.avatarRadio}
                name="avatar"
                onChange={() => chooseAvatar(id)}
                type="radio"
                value={id}
              />
              <Avatar avatar={id} name={profile.username || email} size={56} />
              <Typography as="span" variant="description2">
                {avatarLabels[id]}
              </Typography>
            </label>
          ))}
        </div>
      </fieldset>

      <div className={styles.fields}>
        <PrimaryInput
          autoComplete="username"
          label="Username"
          maxLength={100}
          name="username"
          onChange={(event) => setProfile({ ...profile, username: event.currentTarget.value })}
          placeholder="Enter username"
          value={profile.username}
        />
        <PrimaryInput
          autoComplete="email"
          label="Email"
          name="email"
          readOnly
          type="email"
          value={email}
        />
        <Typography as="p" className={styles.note} variant="description2">
          Your sign-in email is set in the server settings, so it cannot be changed here.
        </Typography>
        <PrimaryInput
          autoComplete="organization"
          label="Organization name"
          maxLength={160}
          name="organizationName"
          onChange={(event) =>
            setProfile({ ...profile, organizationName: event.currentTarget.value })
          }
          placeholder="Enter organization name"
          value={profile.organizationName}
        />
        <Typography aria-live="polite" as="p" className={styles.note} variant="description2">
          {saveStatus === "saved" && profile === initialProfile ? "Changes save automatically." : statusText}
        </Typography>
      </div>

      <button
        aria-controls="change-password-section"
        aria-expanded={status !== "closed"}
        className={`${styles.changePassword} ${typographyClasses.description3}`}
        onClick={() => (status === "closed" ? setStatus("editing") : closePasswordSection())}
        disabled={busy}
        type="button"
      >
        Change password
      </button>

      {status !== "closed" && (
        <form
          className={styles.passwordSection}
          id="change-password-section"
          onSubmit={savePassword}
        >
          <PrimaryInput
            autoComplete="new-password"
            disabled={busy}
            label="New password"
            name="newPassword"
            onChange={(event) => setNewPassword(event.currentTarget.value)}
            placeholder="Enter new password"
            type="password"
            value={newPassword}
          />
          <PrimaryInput
            autoComplete="new-password"
            disabled={busy}
            label="Confirm password"
            name="confirmPassword"
            onChange={(event) => setConfirmPassword(event.currentTarget.value)}
            placeholder="Confirm new password"
            type="password"
            value={confirmPassword}
          />
          <div aria-live="polite" className={styles.saveRow}>
            <SecondaryButton
              className={status === "saved" ? styles.savedButton : undefined}
              disabled={busy}
              type="submit"
              width={140}
            >
              <span className={styles.buttonLabel} key={status}>
                {status === "saving" && <span aria-hidden="true" className={styles.spinner} />}
                {status === "saved" && <span aria-hidden="true" className={styles.check} />}
                {status === "saving" ? "Saving..." : status === "saved" ? "Saved" : "Save"}
              </span>
            </SecondaryButton>
            {status === "saved" && (
              <Typography as="span" className={styles.successText} variant="description">
                Password saved successfully
              </Typography>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
