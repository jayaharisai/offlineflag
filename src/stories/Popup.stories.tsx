import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SecondaryButton } from "../components/ui/secondary-button";
import { Popup } from "../components/ui/popup";

const meta = {
  title: "Popup",
  component: Popup,
  args: {
    onCloseRequest: () => {},
    open: false,
    title: "Popup title",
  },
  parameters: {
    layout: "fullscreen",
  },
} satisfies Meta<typeof Popup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function RenderPopup() {
    const [open, setOpen] = useState(false);

    return (
      <>
        <SecondaryButton onClick={() => setOpen(true)}>Open popup</SecondaryButton>
        <Popup
          onCloseRequest={() => setOpen(false)}
          onClosed={() => setOpen(false)}
          open={open}
          title="Popup title"
          width={600}
        >
          <p>Popup content</p>
        </Popup>
      </>
    );
  },
};

export const WithCloseButton: Story = {
  render: function RenderPopup() {
    const [open, setOpen] = useState(false);

    return (
      <>
        <SecondaryButton onClick={() => setOpen(true)}>Open popup</SecondaryButton>
        <Popup
          onCloseRequest={() => setOpen(false)}
          onClosed={() => setOpen(false)}
          open={open}
          showCloseButton
          title="Popup title"
          width={600}
        >
          <p>Popup content</p>
        </Popup>
      </>
    );
  },
};
