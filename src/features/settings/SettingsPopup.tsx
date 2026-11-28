import type { ReactNode } from "react";
import { Popup } from "@/components/ui/popup";

/** The Popup used by the settings dialogs: 500px wide, with a close button, closing through `onClose`. */
export function SettingsPopup({
  children,
  onClose,
  open,
  title,
}: {
  children: ReactNode;
  onClose: () => void;
  open: boolean;
  title: string;
}) {
  return (
    <Popup
      gap={20}
      onCloseRequest={onClose}
      onClosed={onClose}
      open={open}
      padding={25}
      showCloseButton
      title={title}
      width={500}
    >
      {children}
    </Popup>
  );
}
