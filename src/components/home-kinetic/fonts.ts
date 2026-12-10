import { Anybody, JetBrains_Mono } from "next/font/google";

/**
 * Homepage-scoped variable fonts for Option H (Kinetic Typography).
 * Anybody exposes both wght (100–900) and wdth (50–150) axes, enabling
 * real scroll-linked weight and width choreography without layout jank.
 */
export const kineticDisplay = Anybody({
  subsets: ["latin"],
  weight: "variable",
  style: ["normal", "italic"],
  axes: ["wdth"],
  display: "swap",
  variable: "--font-kinetic-display",
});

export const kineticMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: "variable",
  display: "swap",
  variable: "--font-kinetic-mono",
});
