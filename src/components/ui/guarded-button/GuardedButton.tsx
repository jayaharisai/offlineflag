import { SecondaryButton, type SecondaryButtonProps } from "../secondary-button";
import { Tooltip } from "../tooltip";

export type GuardedButtonProps = SecondaryButtonProps & {
  /** When set, the button is disabled and hovering it explains why. */
  disabledReason?: string | null;
};

/** A Secondary Button that cannot be used yet and tells the user what to do first. */
export function GuardedButton({ disabledReason, disabled, ...props }: GuardedButtonProps) {
  return (
    <Tooltip align="end" content={disabledReason || undefined}>
      <SecondaryButton {...props} disabled={disabled || Boolean(disabledReason)} />
    </Tooltip>
  );
}
