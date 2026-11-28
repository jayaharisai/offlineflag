"use client";

import { useState, type KeyboardEvent } from "react";
import { MAX_TAGS, MAX_TAG_LENGTH } from "@/lib/security/text-rules";
import { PrimaryInput } from "../primary-input";
import { Tag } from "../tag";
import styles from "./TagsInput.module.css";

export type TagsInputProps = {
  tags: string[];
  onChange: (tags: string[]) => void;
  /** When set, each tag is also posted with a surrounding form under this field name. */
  name?: string;
};

/** Enter adds a removable tag; Backspace on an empty field removes the last one. */
export function TagsInput({ tags, onChange, name }: TagsInputProps) {
  const [draft, setDraft] = useState("");

  const commit = () => {
    const tag = draft.trim().slice(0, MAX_TAG_LENGTH);
    if (tag && tags.length < MAX_TAGS && !tags.some((t) => t.toLowerCase() === tag.toLowerCase())) {
      onChange([...tags, tag]);
    }
    setDraft("");
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      // Enter adds the tag instead of submitting a surrounding form.
      event.preventDefault();
      commit();
    } else if (event.key === "Backspace" && draft === "" && tags.length > 0) {
      onChange(tags.slice(0, -1));
    }
  };

  return (
    <div className={styles.tags}>
      <PrimaryInput
        autoComplete="off"
        disabled={tags.length >= MAX_TAGS}
        label="Tags"
        maxLength={MAX_TAG_LENGTH}
        onChange={(event) => setDraft(event.currentTarget.value)}
        onKeyDown={onKeyDown}
        placeholder="Type a tag and press Enter"
        value={draft}
      />
      {tags.length > 0 && (
        <div className={styles.tagList}>
          {tags.map((tag) => (
            <span key={tag}>
              <Tag onRemove={() => onChange(tags.filter((t) => t !== tag))} removeLabel={`Remove tag ${tag}`}>
                {tag}
              </Tag>
              {name ? <input name={name} type="hidden" value={tag} /> : null}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
