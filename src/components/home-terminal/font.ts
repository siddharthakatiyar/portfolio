import { Martian_Mono } from "next/font/google";

/**
 * Homepage-only typeface. Martian Mono is variable on weight and width, so one
 * file covers the wide, heavy name and the narrower reading text.
 */
export const martianMono = Martian_Mono({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-ht-mono",
  display: "swap",
});
