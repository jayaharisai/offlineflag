import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Tag } from "../components/ui/tag";

const meta = { title: "Tag", component: Tag } satisfies Meta<typeof Tag>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { children: "production" } };

export const Removable: Story = {
  args: { children: "production", onRemove: () => {}, removeLabel: "Remove tag production" },
};
