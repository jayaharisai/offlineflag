import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SideMenuBar } from "../components/ui/side-menu-bar";
import { sampleWorkspaces } from "./sample-data";

const meta = {
  title: "Side Menu Bar",
  component: SideMenuBar,
  parameters: {
    layout: "fullscreen",
  },
  args: {
    activeMenuItemId: "flags",
    user: { name: "admin@example.com", role: "Super admin" },
    expandedMenuItemIds: ["feature-management"],
    workspaces: sampleWorkspaces,
    selection: { workspaceId: "acme", projectId: "web" },
    onSelectionChange: () => {},
  },
} satisfies Meta<typeof SideMenuBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => {
    const [selection, setSelection] = useState(args.selection);
    return <SideMenuBar {...args} onSelectionChange={setSelection} selection={selection} />;
  },
};

export const NoWorkspaces: Story = {
  args: { workspaces: [], selection: { workspaceId: "", projectId: "" } },
};
