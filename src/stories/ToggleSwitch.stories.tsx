import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ToggleSwitch } from "../components/ui/toggle-switch";

const meta = {
  title: "Toggle Switch",
  component: ToggleSwitch,
  args: { checked: false, onCheckedChange: () => {}, "aria-label": "Flag enabled" },
} satisfies Meta<typeof ToggleSwitch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Off: Story = {};

export const On: Story = { args: { checked: true } };

export const Interactive: Story = {
  render: (args) => {
    const [checked, setChecked] = useState(false);
    return <ToggleSwitch {...args} checked={checked} onCheckedChange={setChecked} />;
  },
};
