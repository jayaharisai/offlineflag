import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { FlagsViewProvider } from "../features/flags/flags-view";
import { FlagsTable } from "../features/flags/FlagsTable";
import { sampleFlags } from "./sample-data";

const sampleEnvironments = [
  { id: "development", label: "Development", color: "#7A5AF8" },
  { id: "staging", label: "Staging", color: "#F04438" },
  { id: "production", label: "Production", color: "#12B76A" },
];

const meta = {
  title: "Data Table",
  component: FlagsTable,
  args: {
    environments: sampleEnvironments,
    hasProject: true,
    // No project id in Storybook, so nothing is saved.
    projectId: "",
    initialEnvironmentIds: ["staging", "production"],
  },
  // The provider holds the flags, the search text and the ticked rows.
  decorators: [
    (Story, { parameters }) => (
      <FlagsViewProvider flags={parameters.flags ?? sampleFlags} searchQuery="">
        <Story />
      </FlagsViewProvider>
    ),
  ],
} satisfies Meta<typeof FlagsTable>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** A project without environments: the "+" menu points to Settings. */
export const NoEnvironments: Story = { args: { environments: [] } };

export const Empty: Story = { parameters: { flags: [] } };
