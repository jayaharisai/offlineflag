import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SdkSetupCard } from "../components/ui/sdk-setup-card";

const meta = {
  title: "SDK Setup Card",
  component: SdkSetupCard,
  parameters: {
    layout: "padded",
  },
} satisfies Meta<typeof SdkSetupCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const CustomCopy: Story = {
  args: {
    title: "SDK setup required",
    description: "Connect your application to manage flags from your dashboard.",
    buttonLabel: "Setup SDK",
  },
};
