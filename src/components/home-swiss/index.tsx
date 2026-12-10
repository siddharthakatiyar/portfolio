import { IBM_Plex_Mono } from "next/font/google";
import type { ProjectStats } from "@/lib/integrations";
import { cn } from "@/lib/utils";
import { SwissHero } from "./hero";
import { ChannelsBand, ExperienceBand, ProjectsBand, RecordBand, WritingBand } from "./sections";
import "./swiss.css";

/** Mono for labels and figures; only this page loads it. */
const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-sw-mono",
  display: "swap",
});

/** Homepage as a data sheet: masthead, specification, instruments, then numbered bands. */
export function SwissHome({ stats }: { stats: ProjectStats }) {
  return (
    <div className={cn("swiss", mono.variable)}>
      <SwissHero stats={stats} />
      <ExperienceBand />
      <ProjectsBand stats={stats} />
      <WritingBand />
      <RecordBand />
      <ChannelsBand />
    </div>
  );
}
