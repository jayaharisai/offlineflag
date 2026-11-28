import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Avatar, avatarIds } from "../components/ui/avatar";

const meta = { title: "Avatar", component: Avatar } satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Initial: Story = { args: { avatar: "initial", name: "Jay" } };

export const Spark: Story = { args: { avatar: "spark", name: "Jay", size: 64 } };

/** All four choices from Settings → Profile. */
export const AllChoices: Story = {
  args: { avatar: "initial", name: "Jay" },
  render: (args) => (
    <div style={{ display: "flex", gap: 16 }}>
      {avatarIds.map((id) => (
        <Avatar {...args} avatar={id} key={id} size={64} />
      ))}
    </div>
  ),
};
