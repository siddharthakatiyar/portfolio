import { Anybody, JetBrains_Mono } from "next/font/google";

/**
 * Homepage-scoped variable fonts for the Living Graph blend.
 * Anybody brings expressive weight (100–900) and width (50–150) axes for
 * monumental display type; JetBrains Mono anchors graph telemetry, indices,
 * and tabular figures.
 */
export const graphDisplay = Anybody({
  subsets: ["latin"],
  weight: "variable",
  style: ["normal", "italic"],
  axes: ["wdth"],
  display: "swap",
  variable: "--font-lg-display",
});

export const graphMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: "variable",
  display: "swap",
  variable: "--font-lg-mono",
});
