import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SecondaryButton } from "../components/ui/secondary-button";
import { Tooltip } from "../components/ui/tooltip";

const meta = {
  title: "Tooltip",
  component: Tooltip,
  decorators: [
    (Story) => (
      <div style={{ padding: "24px 24px 80px" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const OnDisabledButton: Story = {
  args: {
    content: "Create an account and a project to create flags.",
    align: "start",
    children: <SecondaryButton disabled>Create Flag</SecondaryButton>,
  },
};

export const NoContent: Story = {
  args: {
    children: <SecondaryButton>Create Flag</SecondaryButton>,
  },
};
