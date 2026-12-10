import { Anybody } from "next/font/google";

/**
 * Homepage-only display face. Anybody is a variable font with weight (100–900) and width
 * (50–150) axes: the deck sets chapter numerals ultra-condensed and light, and chapter titles
 * expanded and heavy. Nothing morphs with scroll; each role gets its axes once.
 */
export const deckDisplay = Anybody({
  subsets: ["latin"],
  weight: "variable",
  axes: ["wdth"],
  display: "swap",
  variable: "--font-deck-display",
});
