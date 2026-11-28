/** An environment as the UI needs it: a name and the color of its dot. */
export type EnvironmentOption = {
  id: string;
  label: string;
  color: string;
};

/** Dot colors given to new environments in turn. */
export const environmentColorPalette = [
  "#7A5AF8",
  "#12B76A",
  "#F79009",
  "#2E90FA",
  "#F04438",
  "#9B51E0",
  "#EC4899",
  "#14B8A6",
  "#F59E0B",
  "#667085",
];
