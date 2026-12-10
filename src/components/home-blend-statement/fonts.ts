import { Anybody, JetBrains_Mono } from "next/font/google";

/**
 * Homepage-only faces. Anybody is a variable face with weight (100–900) and width (50–150)
 * axes: the statement and the chapter titles are set heavy and condensed so they can run
 * very large. JetBrains Mono is kept for data: dates, figures, the retrieval drawing's labels.
 */
export const statementDisplay = Anybody({
  subsets: ["latin"],
  weight: "variable",
  axes: ["wdth"],
  display: "swap",
  variable: "--font-statement-display",
});

export const statementMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-statement-mono",
});
