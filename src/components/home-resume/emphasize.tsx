import { Fragment, type ReactNode } from "react";

/**
 * Figures a scanning reader should catch first. Only phrases that already
 * appear in src/content are listed; a phrase that disappears from the copy
 * simply stops matching, so the text itself is never changed here.
 */
const FIGURES = [
  "20+ services",
  "1B+ rows",
  "969 GB production database",
  "5,000 simulated users",
  "95% to 44%",
  "98 GB",
  "55 s to 0.6 ms",
  "5.5M queued messages",
  "hosted multi-user MCP server",
  "approximately 15 services",
  "from hours to 30 seconds",
];

const pattern = new RegExp(`(${FIGURES.map((f) => f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`);

/** Wraps known figures in <strong> so the quantified parts of a bullet stand out. */
export function emphasize(text: string): ReactNode {
  const parts = text.split(pattern);
  if (parts.length === 1) return text;
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i}>{part}</strong> : <Fragment key={i}>{part}</Fragment>
  );
}
