import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Pagination } from "../components/ui/pagination";

const meta = {
  title: "Pagination",
  component: Pagination,
  args: { page: 1, pageSize: 25, total: 140, itemLabel: "flags", onPageChange: () => {} },
} satisfies Meta<typeof Pagination>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Interactive: Story = {
  render: (args) => {
    const [page, setPage] = useState(args.page);
    return <Pagination {...args} onPageChange={setPage} page={page} />;
  },
};

/** Everything fits on one page, so nothing is shown. */
export const SinglePage: Story = { args: { total: 12 } };
