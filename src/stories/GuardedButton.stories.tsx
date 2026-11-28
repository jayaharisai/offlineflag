import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { GuardedButton } from "../components/ui/guarded-button";

const meta = {
  title: "Guarded Button",
  component: GuardedButton,
  decorators: [
    (Story) => (
      <div style={{ display: "flex", justifyContent: "flex-end", padding: "24px 24px 80px" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof GuardedButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = { args: { children: "Create project" } };

/** Hover or focus the button to see why it is disabled. */
export const Guarded: Story = {
  args: { children: "Create project", disabledReason: "Create an account to create projects." },
};
