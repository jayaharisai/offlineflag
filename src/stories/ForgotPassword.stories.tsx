import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ForgotPassword } from "../components/ui/forgot-password";

const meta = {
  title: "Forgot Password",
  component: ForgotPassword,
} satisfies Meta<typeof ForgotPassword>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    href: "#forgot-password",
  },
};
