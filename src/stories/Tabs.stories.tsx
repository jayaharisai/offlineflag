import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { TabPanel, Tabs } from "../components/ui/tabs";

const meta = {
  title: "Tabs",
  component: Tabs,
  args: {
    "aria-label": "Example tabs",
    idPrefix: "example",
    activeId: "profile",
    onChange: () => {},
    items: [
      { id: "profile", label: "Profile" },
      { id: "accounts", label: "Accounts" },
      { id: "projects", label: "Projects" },
      { id: "environments", label: "Environments" },
    ],
  },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Interactive: Story = {
  render: (args) => {
    const [activeId, setActiveId] = useState("profile");
    return <Tabs {...args} activeId={activeId} onChange={setActiveId} />;
  },
};

export const WithPanel: Story = {
  render: (args) => {
    const [activeId, setActiveId] = useState("profile");
    const ids = args.items.map((item) => item.id);
    return (
      <div style={{ display: "grid", gap: 20 }}>
        <Tabs {...args} activeId={activeId} onChange={setActiveId} />
        <TabPanel activeId={activeId} idPrefix={args.idPrefix} tabIds={ids}>
          Content for {activeId}
        </TabPanel>
      </div>
    );
  },
};

/** Equal-width tabs with a pill behind the active one, used in the flag details side panel. */
export const Segmented: Story = {
  args: {
    items: [
      { id: "details", label: "Details" },
      { id: "controls", label: "Controls" },
    ],
    activeId: "details",
    variant: "segmented",
  },
  render: (args) => {
    const [activeId, setActiveId] = useState("details");
    return (
      <div style={{ width: 280 }}>
        <Tabs {...args} activeId={activeId} onChange={setActiveId} />
      </div>
    );
  },
};
