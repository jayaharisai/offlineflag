import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { OutlineButton } from "../components/ui/outline-button";

const meta = {
  title: "Outline Button",
  component: OutlineButton,
} satisfies Meta<typeof OutlineButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: "Delete",
  },
};

export const Disabled: Story = {
  args: {
    children: "Delete",
    disabled: true,
  },
};

export const FullWidth: Story = {
  args: {
    children: "Delete",
    width: "100%",
  },
};
