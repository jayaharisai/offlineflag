import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { TagsInput } from "../components/ui/tags-input";

const meta = { title: "Tags Input", component: TagsInput, args: { tags: [], onChange: () => {} } } satisfies Meta<typeof TagsInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Interactive: Story = {
  render: (args) => {
    const [tags, setTags] = useState(["production", "beta"]);
    return (
      <div style={{ width: 360 }}>
        <TagsInput {...args} onChange={setTags} tags={tags} />
      </div>
    );
  },
};
