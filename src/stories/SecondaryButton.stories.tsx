import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SecondaryButton } from "../components/ui/secondary-button";

const meta = {
  title: "Secondary Button",
  component: SecondaryButton,
} satisfies Meta<typeof SecondaryButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: "Setup SDK",
  },
};

export const FullWidth: Story = {
  args: {
    children: "Setup SDK",
    width: "100%",
  },
};
