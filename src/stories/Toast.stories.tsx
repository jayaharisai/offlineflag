import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SecondaryButton } from "../components/ui/secondary-button";
import { ToastProvider, useToast } from "../components/ui/toast";

function ToastButtons() {
  const { showToast } = useToast();
  return (
    <div style={{ display: "flex", gap: 12 }}>
      <SecondaryButton onClick={() => showToast("Enter a valid email address.")}>
        Show error
      </SecondaryButton>
      <SecondaryButton onClick={() => showToast("Flag created.", { variant: "success" })}>
        Show success
      </SecondaryButton>
    </div>
  );
}

const meta = {
  title: "Toast",
  component: ToastProvider,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <div style={{ minHeight: "100vh", padding: 24 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ToastProvider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { children: <ToastButtons /> },
};
