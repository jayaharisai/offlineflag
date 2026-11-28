import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PrimaryTextarea } from "../components/ui/primary-textarea";

const meta = {
  title: "Primary Textarea",
  component: PrimaryTextarea,
} satisfies Meta<typeof PrimaryTextarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    label: "Description",
    placeholder: "Enter description",
  },
};
