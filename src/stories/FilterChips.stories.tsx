import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { FilterChips } from "../components/ui/filter-chips";

const meta = {
  title: "Filter Chips",
  component: FilterChips,
  args: {
    ariaLabel: "Filter SDKs",
    activeId: "all",
    onChange: () => {},
    chips: [
      { id: "all", label: "All SDKs", count: 15 },
      { id: "web", label: "Web and frontend", count: 3 },
      { id: "mobile", label: "Mobile", count: 4 },
      { id: "server", label: "Backend and server", count: 8 },
    ],
  },
} satisfies Meta<typeof FilterChips>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Interactive: Story = {
  render: (args) => {
    const [activeId, setActiveId] = useState(args.activeId);
    return <FilterChips {...args} activeId={activeId} onChange={setActiveId} />;
  },
};
