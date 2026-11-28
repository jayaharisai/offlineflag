"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { Typography, typographyClasses } from "../typography";
import styles from "./DropDown.module.css";

export type DropDownOption = {
  icon?: string;
  label: string;
  value: string;
};

export type DropDownProps = {
  defaultValue?: string;
  disabled?: boolean;
  id?: string;
  label: string;
  hideLabel?: boolean;
  name?: string;
  onChange?: (value: string) => void;
  options: DropDownOption[];
  required?: boolean;
  value?: string;
  width?: CSSProperties["width"];
};

export function DropDown({
  defaultValue,
  disabled,
  id,
  label,
  hideLabel = false,
  name,
  onChange,
  options,
  required,
  value,
  width = "100%",
}: DropDownProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const listboxId = `${selectId}-options`;
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [uncontrolledValue, setUncontrolledValue] = useState(
    defaultValue ?? options[0]?.value ?? "",
  );
  const [isOpen, setIsOpen] = useState(false);
  const [requiredError, setRequiredError] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(0, options.findIndex((option) => option.value === defaultValue)),
  );
  const selectedValue = value ?? uncontrolledValue;
  const selectedOption = options.find(
    (option) => option.value === selectedValue,
  );
  const isDisabled = disabled || options.length === 0;
  const showRequiredError = requiredError && !selectedOption;

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen]);

  function chooseOption(option: DropDownOption, index: number) {
    if (value === undefined) setUncontrolledValue(option.value);
    onChange?.(option.value);
    setActiveIndex(index);
    setIsOpen(false);
    setRequiredError(false);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (isDisabled) return;

    const selectedIndex = Math.max(
      0,
      options.findIndex((option) => option.value === selectedValue),
    );

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!isOpen) {
        setActiveIndex(selectedIndex);
        setIsOpen(true);
        return;
      }

      const direction = event.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((current) =>
        (current + direction + options.length) % options.length,
      );
    } else if (event.key === "Home" && isOpen) {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === "End" && isOpen) {
      event.preventDefault();
      setActiveIndex(options.length - 1);
    } else if (
      (event.key === "Enter" || event.key === " ") &&
      !isOpen
    ) {
      event.preventDefault();
      setActiveIndex(selectedIndex);
      setIsOpen(true);
    } else if ((event.key === "Enter" || event.key === " ") && isOpen) {
      event.preventDefault();
      const option = options[activeIndex];
      if (option) chooseOption(option, activeIndex);
    } else if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      setIsOpen(false);
    }
  }

  return (
    <div className={styles.field} ref={rootRef} style={{ width }}>
      <label
        className={`${styles.label} ${hideLabel ? styles.visuallyHidden : ""}`}
        htmlFor={selectId}
      >
        <Typography variant="label">{label}</Typography>
      </label>
      <div className={styles.control}>
        <button
          aria-activedescendant={isOpen ? `${listboxId}-option-${activeIndex}` : undefined}
          aria-controls={listboxId}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-label={label}
          aria-describedby={
            showRequiredError ? `${selectId}-required-error` : undefined
          }
          aria-invalid={showRequiredError || undefined}
          aria-required={required || undefined}
          className={`${styles.trigger} ${typographyClasses.dropdownText}`}
          disabled={isDisabled}
          id={selectId}
          ref={triggerRef}
          onClick={() => {
            if (!isDisabled) {
              setActiveIndex(
                Math.max(
                  0,
                  options.findIndex((option) => option.value === selectedValue),
                ),
              );
              setIsOpen((open) => !open);
            }
          }}
          onBlur={() => setIsOpen(false)}
          onKeyDown={handleKeyDown}
          role="combobox"
          type="button"
        >
          {selectedOption?.icon && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              aria-hidden="true"
              className={styles.optionIcon}
              src={selectedOption.icon}
              alt=""
            />
          )}
          <span className={styles.selectedLabel}>
            {selectedOption?.label ?? "Select an option"}
          </span>
          <span
            aria-hidden="true"
            className={`${styles.arrowIcon} ${isOpen ? styles.arrowOpen : ""}`}
          />
        </button>

        {isOpen && (
          <ul
            className={styles.menu}
            id={listboxId}
            // Keep focus on the trigger so its blur handler doesn't close the list before a click lands.
            onMouseDown={(event) => event.preventDefault()}
            role="listbox"
          >
            {options.map((option, index) => (
              <li
                aria-selected={option.value === selectedValue}
                className={`${styles.option} ${index === activeIndex ? styles.optionActive : ""}`}
                id={`${listboxId}-option-${index}`}
                key={option.value}
                onClick={() => chooseOption(option, index)}
                onMouseEnter={() => setActiveIndex(index)}
                role="option"
              >
                {option.icon && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    aria-hidden="true"
                    className={styles.optionIcon}
                    src={option.icon}
                    alt=""
                  />
                )}
                <span className={styles.optionLabel}>{option.label}</span>
                {option.value === selectedValue && (
                  <span aria-hidden="true" className={styles.checkmark} />
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
      <select
        aria-hidden="true"
        className={styles.nativeSelect}
        disabled={isDisabled}
        name={name}
        onChange={() => {}}
        onInvalid={(event) => {
          event.preventDefault();
          setRequiredError(true);
          setIsOpen(true);
          triggerRef.current?.focus();
        }}
        required={required}
        tabIndex={-1}
        value={selectedValue}
      >
        <option value="">Select an option</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {showRequiredError && (
        <div
          className={styles.requiredError}
          id={`${selectId}-required-error`}
          role="alert"
        >
          <Typography as="p" variant="description2">
            Choose an option.
          </Typography>
        </div>
      )}
    </div>
  );
}
