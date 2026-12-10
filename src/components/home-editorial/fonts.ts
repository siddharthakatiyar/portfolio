import { JetBrains_Mono, STIX_Two_Text } from "next/font/google";

/** STIX Two: the face scientific and engineering journals are set in. Homepage only. */
export const edSerif = STIX_Two_Text({
  subsets: ["latin"],
  weight: "variable",
  style: ["normal", "italic"],
  variable: "--font-ed-serif",
  display: "swap",
});

/** For dates, figures and measurements only. */
export const edMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-ed-mono",
  display: "swap",
});
