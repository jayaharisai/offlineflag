import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PrimaryButton } from "../components/ui/primary-button";

const meta = {
  title: "Primary Button",
  component: PrimaryButton,
} satisfies Meta<typeof PrimaryButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: "Continue",
    type: "button",
  },
};

export const FullWidth: Story = {
  args: {
    children: "Continue",
    type: "button",
    width: "100%",
  },
};
