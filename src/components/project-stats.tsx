import { Download, GitFork, Star, Tag } from "lucide-react";
import type { ProjectStats } from "@/lib/integrations";

/** Live GitHub and npm numbers. Renders nothing when the APIs were unreachable. */
export function ProjectStatsRow({ stats }: { stats: ProjectStats }) {
  const { repo, npm } = stats;
  const items = [
    npm?.version ? { icon: Tag, label: "Latest npm version", text: `v${npm.version}` } : null,
    npm?.weeklyDownloads != null
      ? { icon: Download, label: "npm downloads last week", text: `${npm.weeklyDownloads.toLocaleString()}/wk` }
      : null,
    repo ? { icon: Star, label: "GitHub stars", text: repo.stars.toLocaleString() } : null,
    repo ? { icon: GitFork, label: "GitHub forks", text: repo.forks.toLocaleString() } : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  if (items.length === 0) return null;

  return (
    <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-muted-foreground">
      {items.map(({ icon: Icon, label, text }) => (
        <li key={label} className="flex items-center gap-1.5" title={label}>
          <Icon className="w-4 h-4 text-primary" aria-hidden="true" />
          <span className="sr-only">{label}: </span>
          <span>{text}</span>
        </li>
      ))}
    </ul>
  );
}
