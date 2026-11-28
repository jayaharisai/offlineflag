import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Menu } from "../components/ui/menu";

const meta = {
  title: "Menu",
  component: Menu,
  args: {
    items: [
      {
        id: "sdk-integration",
        label: "SDK & Integration",
        icon: "/icons/sdk.svg",
      },
      {
        id: "feature-management",
        label: "Feature management",
        icon: "/icons/flag.svg",
        children: [
          { id: "flags", label: "Flags", icon: "/icons/flag.svg" },
        ],
      },
    ],
  },
} satisfies Meta<typeof Menu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithFlagsSelected: Story = {
  args: {
    defaultActiveItemId: "flags",
    defaultExpandedItemIds: ["feature-management"],
  },
};
