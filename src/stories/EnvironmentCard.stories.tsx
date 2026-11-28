import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { EnvironmentCard } from "../components/ui/environment-card";

const meta = {
  title: "Environment Card",
  component: EnvironmentCard,
  args: { label: "Production", color: "#12B76A" },
} satisfies Meta<typeof EnvironmentCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Active: Story = { args: { active: true } };

export const Inactive: Story = { args: { active: false } };
