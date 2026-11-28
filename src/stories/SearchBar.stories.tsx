import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SearchBar } from "../components/ui/search-bar";

const meta = {
  title: "Search Bar",
  component: SearchBar,
  args: {
    placeholder: "Search",
  },
} satisfies Meta<typeof SearchBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const CustomWidth: Story = {
  args: {
    placeholder: "Search flags",
    width: "100%",
  },
};
