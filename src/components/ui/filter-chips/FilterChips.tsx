import { Typography } from "../typography";
import styles from "./FilterChips.module.css";

export type FilterChip = { id: string; label: string; count?: number };

export type FilterChipsProps = {
  chips: FilterChip[];
  activeId: string;
  onChange: (id: string) => void;
  ariaLabel: string;
};

/** A row of pill buttons, one of them chosen, optionally with a count. Used to filter a list or grid. */
export function FilterChips({ chips, activeId, onChange, ariaLabel }: FilterChipsProps) {
  return (
    <div aria-label={ariaLabel} className={styles.chips} role="group">
      {chips.map((chip) => (
        <button
          aria-pressed={chip.id === activeId}
          className={`${styles.chip} ${chip.id === activeId ? styles.active : ""}`}
          key={chip.id}
          onClick={() => onChange(chip.id)}
          type="button"
        >
          <Typography as="span" variant="buttonText">
            {chip.label}
          </Typography>
          {chip.count === undefined ? null : (
            <Typography as="span" className={styles.count} variant="buttonText">
              {chip.count}
            </Typography>
          )}
        </button>
      ))}
    </div>
  );
}
