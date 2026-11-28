import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { DropDown } from "../components/ui/drop-down";

const meta = {
  title: "Drop Down",
  component: DropDown,
  args: {
    label: "Project",
    name: "project",
    options: [
      { value: "projects", label: "Projects", icon: "/icons/projects.svg" },
      { value: "folders", label: "Folders", icon: "/icons/folders.svg" },
      { value: "sdk", label: "SDK", icon: "/icons/sdk.svg" },
    ],
  },
} satisfies Meta<typeof DropDown>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const CustomWidth: Story = {
  args: { width: 240 },
};
