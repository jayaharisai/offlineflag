import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CodeBlock } from "../components/ui/code-block";

const meta = {
  title: "Code Block",
  component: CodeBlock,
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 560 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CodeBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Request: Story = {
  args: {
    label: "Request",
    code: 'curl https://your-host/api/sdk/v1/flags \\\n  -H "Authorization: Bearer ofk_your_access_key"',
  },
};
