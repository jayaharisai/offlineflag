import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { UserCard } from "../components/ui/user-card";

const meta = {
  title: "User Card",
  component: UserCard,
} satisfies Meta<typeof UserCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { name: "admin@example.com", role: "Super admin" },
};

/** As it appears at the foot of the dark sidebar. */
export const InSidebar: Story = {
  args: { avatar: "bot", name: "Jay", role: "Super admin" },
  decorators: [
    (Story) => (
      <div className="of-dark" style={{ width: 239, padding: 16, background: "#0c0c0c" }}>
        <Story />
      </div>
    ),
  ],
};
