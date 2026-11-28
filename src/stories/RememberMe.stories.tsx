import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { RememberMe } from "../components/ui/remember-me";

const meta = {
  title: "Remember Me",
  component: RememberMe,
} satisfies Meta<typeof RememberMe>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    label: "Remember me",
  },
};
