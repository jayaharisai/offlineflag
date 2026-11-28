import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Steps } from "../components/ui/steps";
import { Typography } from "../components/ui/typography";

const meta = { title: "Steps", component: Steps, args: { ariaLabel: "Setup steps", steps: [] } } satisfies Meta<typeof Steps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const InProgress: Story = {
  args: {
    steps: [
      { id: "one", title: "Choose your SDK", status: "done", summary: <Typography as="p" variant="description">Node.js (Server)</Typography>, onSelect: () => {} },
      { id: "two", title: "Create an access key", status: "active", children: <Typography as="p" variant="description">Open Settings → Access keys and create a key.</Typography> },
      { id: "three", title: "Install the package", status: "locked" },
      { id: "four", title: "Initialize the SDK", status: "locked" },
    ],
  },
};
