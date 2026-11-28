"use client";

import { useEffect, useRef, useState } from "react";
import { PrimaryInput } from "@/components/ui/primary-input";
import { PrimaryTextarea } from "@/components/ui/primary-textarea";
import { DropDown } from "@/components/ui/drop-down";
import { Popup } from "@/components/ui/popup";
import { GuardedButton } from "@/components/ui/guarded-button";
import { SecondaryButton } from "@/components/ui/secondary-button";
import { Typography, typographyClasses } from "@/components/ui/typography";
import { createFlag } from "@/app/actions/flags";
import { useToastedFormAction } from "@/hooks/useToastedFormAction";
import { slugifyKey } from "@/lib/slugify-key";
import { VariationsEditor } from "./VariationsEditor";
import styles from "./CreateFlagButton.module.css";

type FlagDraft = {
  name: string;
  key: string;
  description: string;
  variant: string;
};

const emptyDraft: FlagDraft = {
  name: "",
  key: "",
  description: "",
  variant: "boolean",
};

const emptyVariations = () => ["", ""];
const hasVariations = (variations: string[]) => variations.some((value) => value !== "");

export type CreateFlagButtonProps = {
  /** When set, the button is disabled and this message shows in a tooltip. */
  disabledReason?: string | null;
};

export function CreateFlagButton({ disabledReason }: CreateFlagButtonProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const warningAnimationRef = useRef<Animation | null>(null);
  const warningFrameRef = useRef<number | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [key, setKey] = useState("");
  const [description, setDescription] = useState("");
  const [selectedVariant, setSelectedVariant] = useState(emptyDraft.variant);
  const [variations, setVariations] = useState<string[]>(emptyVariations);
  const [keyEdited, setKeyEdited] = useState(false);
  const [showCloseWarning, setShowCloseWarning] = useState(false);
  const isDirty =
    name !== emptyDraft.name ||
    key !== emptyDraft.key ||
    description !== emptyDraft.description ||
    selectedVariant !== emptyDraft.variant ||
    hasVariations(variations);

  const resetDraft = () => {
    setName(emptyDraft.name);
    setKey(emptyDraft.key);
    setDescription(emptyDraft.description);
    setSelectedVariant(emptyDraft.variant);
    setVariations(emptyVariations());
    setKeyEdited(false);
    setShowCloseWarning(false);
  };

  // The key follows the name until the user types their own key.
  const changeName = (value: string) => {
    setName(value);
    if (!keyEdited) setKey(slugifyKey(value));
  };

  const changeKey = (value: string) => {
    const nextKey = slugifyKey(value);
    // Clearing the key hands control back to the name.
    setKeyEdited(nextKey !== "");
    setKey(nextKey === "" ? slugifyKey(name) : nextKey);
  };

  const [, formAction, isPending] = useToastedFormAction(createFlag, {
    successMessage: "Flag created.",
    onSaved: () => {
      resetDraft();
      setIsOpen(false);
    },
  });

  const setCloseWarning = (show: boolean) => {
    const dialog = dialogRef.current;
    const startHeight = dialog?.open
      ? dialog.getBoundingClientRect().height
      : null;
    warningAnimationRef.current?.cancel();
    if (warningFrameRef.current !== null) {
      cancelAnimationFrame(warningFrameRef.current);
      warningFrameRef.current = null;
    }

    setShowCloseWarning(show);
    if (
      !dialog?.open ||
      startHeight === null ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    warningFrameRef.current = requestAnimationFrame(() => {
      warningFrameRef.current = null;
      if (!dialog.open) return;

      const endHeight = dialog.getBoundingClientRect().height;
      if (Math.abs(startHeight - endHeight) < 1) return;

      warningAnimationRef.current = dialog.animate(
        [{ height: `${startHeight}px` }, { height: `${endHeight}px` }],
        { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );
    });
  };

  const openDialog = () => {
    if (isOpen) return;
    setShowCloseWarning(false);
    setIsOpen(true);
  };

  const closeDialog = () => {
    if (isDirty) {
      setCloseWarning(true);
      return;
    }
    setIsOpen(false);
  };

  const discardChanges = () => {
    resetDraft();
    setIsOpen(false);
  };

  useEffect(
    () => () => {
      if (warningFrameRef.current !== null) {
        cancelAnimationFrame(warningFrameRef.current);
      }
      warningAnimationRef.current?.cancel();
    },
    [],
  );

  return (
    <>
      <GuardedButton disabledReason={disabledReason} onClick={openDialog}>
        Create Flag
      </GuardedButton>
      <Popup
        dialogRef={dialogRef}
        gap={20}
        onCloseRequest={closeDialog}
        onClosed={() => {
          setIsOpen(false);
          setShowCloseWarning(false);
        }}
        open={isOpen}
        padding={50}
        title="Create Flag"
        width={900}
      >
        <form action={formAction} className={styles.form}>
        <div className={styles.fields}>
          <PrimaryInput
            label="Name"
            name="name"
            onChange={(event) => changeName(event.currentTarget.value)}
            placeholder="Enter name"
            value={name}
          />
          <div className={styles.keyField}>
            <PrimaryInput
              label="Key"
              name="key"
              onChange={(event) => changeKey(event.currentTarget.value)}
              placeholder="Enter key"
              value={key}
            />
            <Typography as="p" variant="description">
              You cannot change a key after creation.
            </Typography>
          </div>
        </div>
        <PrimaryTextarea
          label="Description"
          name="description"
          onChange={(event) => setDescription(event.currentTarget.value)}
          placeholder="Enter description"
          value={description}
        />
        <div className={styles.variantField}>
          <DropDown
            label="Variants"
            name="variant"
            onChange={(value) => {
              setSelectedVariant(value);
              // A list for one type does not fit another, so start again.
              setVariations(emptyVariations());
            }}
            options={[
              { value: "boolean", label: "Boolean" },
              { value: "string", label: "String" },
              { value: "number", label: "Number" },
              { value: "json", label: "JSON" },
            ]}
            value={selectedVariant}
            width={200}
          />
          {selectedVariant !== "boolean" && (
            <VariationsEditor
              onChange={setVariations}
              values={variations}
              variant={selectedVariant as "string" | "number" | "json"}
            />
          )}
          {selectedVariant === "boolean" && (
            <div className={styles.booleanSection}>
              <div aria-label="Boolean values" className={styles.booleanValues} role="group">
                <span className={`${styles.valueTag} ${typographyClasses.description2}`}>
                  <span aria-hidden="true" className={`${styles.valueMarker} ${styles.trueMarker}`} />
                  true
                </span>
                <span className={`${styles.valueTag} ${typographyClasses.description2}`}>
                  <span aria-hidden="true" className={`${styles.valueMarker} ${styles.falseMarker}`} />
                  false
                </span>
              </div>
              <Typography as="p" className={styles.booleanDescription} variant="text">
                Serve <strong>false</strong>{" "}
                <span aria-hidden="true" className={`${styles.descriptionOutline} ${styles.falseOutline}`} />{" "}
                when the flag is off, and <strong>true</strong>{" "}
                <span aria-hidden="true" className={`${styles.descriptionOutline} ${styles.trueOutline}`} />{" "}
                when the flag is on.
              </Typography>
            </div>
          )}
        </div>
        <hr aria-hidden="true" className={styles.divider} />
        <div className={styles.actions}>
          {showCloseWarning && (
            <div className={styles.closeWarning} role="alert">
              <Typography as="p" variant="description">
                You have unsaved changes. Save them or discard them before closing.
              </Typography>
              <div className={styles.warningActions}>
                <SecondaryButton onClick={() => setCloseWarning(false)}>
                  Keep editing
                </SecondaryButton>
                <SecondaryButton
                  className={styles.discardButton}
                  onClick={discardChanges}
                >
                  Discard changes
                </SecondaryButton>
              </div>
            </div>
          )}
          <SecondaryButton disabled={isPending} type="submit" width={110}>
            {isPending ? "Creating..." : "Create"}
          </SecondaryButton>
        </div>
        </form>
      </Popup>
    </>
  );
}
