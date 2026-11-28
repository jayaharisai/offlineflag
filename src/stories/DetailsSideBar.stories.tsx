import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { DetailsSideBar } from "../components/ui/details-side-bar";
import { FlagDetailsPanel } from "../features/flags/FlagDetailsPanel";
import { sampleFlags } from "./sample-data";

const meta = {
  title: "Details Side Bar",
  component: DetailsSideBar,
  parameters: { layout: "fullscreen" },
  args: { expanded: false, onExpandedChange: () => {} },
  decorators: [
    (Story) => (
      <div style={{ display: "flex", justifyContent: "flex-end", minHeight: "100vh" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DetailsSideBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Collapsed: Story = {};

export const Expanded: Story = {
  args: { expanded: true, children: <FlagDetailsPanel flag={sampleFlags[0]} /> },
};

export const Interactive: Story = {
  render: (args) => {
    const [expanded, setExpanded] = useState(false);
    return <DetailsSideBar {...args} expanded={expanded} onExpandedChange={setExpanded}>
        <FlagDetailsPanel flag={sampleFlags[0]} />
      </DetailsSideBar>;
  },
};
