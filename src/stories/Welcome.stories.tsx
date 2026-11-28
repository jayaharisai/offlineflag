import type { Meta, StoryObj } from "@storybook/nextjs-vite";

const meta = {
  title: "Welcome",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Introduction: Story = {
  render: () => (
    <main
      style={{
        maxWidth: 640,
        margin: "64px auto",
        padding: 32,
        color: "#202124",
      }}
    >
      <h1 style={{ margin: 0, fontSize: 36, lineHeight: 1.2 }}>
        Introduction
      </h1>
    </main>
  ),
};
