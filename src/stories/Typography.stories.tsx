import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import {
  Typography,
  typographyVariants,
  type TypographyVariant,
} from "../components/ui/typography";

const sampleText: Record<TypographyVariant, string> = {
  title: "A title for your page",
  hugeText: "Huge text",
  heading1: "Heading one",
  logoText: "Offlineflag",
  italic: "Italic text for emphasis",
  label: "Form or section label",
  dropdownText: "Selected dropdown option",
  buttonText: "Button text",
  linkText: "Link text",
  placeholder: "Placeholder text",
  text: "Normal body text for paragraphs and general content.",
  description: "Supporting description text for additional context.",
  description2: "Smaller supporting description text.",
  description3: "Underlined text link.",
};

const meta = {
  title: "Typography",
  component: Typography,
} satisfies Meta<typeof Typography>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Samples: Story = {
  args: { children: "" },
  render: () => (
    <div style={{ display: "grid", gap: 24, maxWidth: 720, padding: 32 }}>
      {typographyVariants.map((variant) => (
        <section key={variant} style={{ display: "grid", gap: 8 }}>
          <Typography variant="label">{variant}</Typography>
          <Typography
            variant={variant}
            style={variant === "italic" ? { color: "#000000" } : undefined}
          >
            {sampleText[variant]}
          </Typography>
        </section>
      ))}
    </div>
  ),
};
