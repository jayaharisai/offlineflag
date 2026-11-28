import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PrimaryInput } from "../components/ui/primary-input";

const meta = {
  title: "Primary Input",
  component: PrimaryInput,
} satisfies Meta<typeof PrimaryInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    label: "Email address",
    placeholder: "Enter your email",
    type: "email",
  },
};

export const Password: Story = {
  args: {
    label: "Password",
    placeholder: "Enter your password",
    type: "password",
  },
};

/** Label kept for screen readers but not shown, for an input inside a sentence or a row. */
export const HiddenLabelWithWidth: Story = {
  args: {
    label: "Rollout percentage",
    hideLabel: true,
    width: "5rem",
    type: "number",
    placeholder: "0",
    defaultValue: 48,
  },
};
