import { DM_Mono, Instrument_Sans } from "next/font/google";

/** Homepage-only faces: Instrument Sans for text and display, DM Mono for labels and figures. */
export const homeSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-home-sans",
  display: "swap",
});

export const homeMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-home-mono",
  display: "swap",
});
