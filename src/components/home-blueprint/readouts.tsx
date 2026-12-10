import { profile } from "@/content";
import { Service } from "./primitives";

type Honor = (typeof profile.honors)[number];

/**
 * Turns "Max Rating: 1735 — Best Global Rank: 381 / 38,000+" into a gauge
 * readout (1735, "max rating") plus the remainder. Falls back to the year.
 */
function readout(honor: Honor) {
  const rating = honor.description.match(/^(Max|Peak) Rating:\s*([\d,]+)\s*(.*)$/i);
  if (rating) {
    const rest = rating[3].replace(/^[—–-]\s*/, "").replace(/^\((.*)\)$/, "$1").trim();
    return { value: rating[2], unit: `${rating[1].toLowerCase()} rating`, note: rest };
  }
  const year = honor.description.match(/\((\d{4})\)/);
  return {
    value: year ? year[1] : "✓",
    unit: year ? "awarded" : "",
    note: honor.description.replace(/\s*\(\d{4}\)/, ""),
  };
}

/** Sheet 04: honours as instrument readouts. */
export function Readouts() {
  return (
    <Service
      id="readouts"
      index="04"
      address="metrics/honors"
      title="Readouts"
      lede="Competitive programming ratings and awards, read straight off the instruments."
    >
      <ul className="grid gap-px border border-(--bp-line) bg-(--bp-line) sm:grid-cols-2 lg:grid-cols-4">
        {profile.honors.map((honor) => {
          const r = readout(honor);
          const body = (
            <>
              <span className="bp-label flex items-center justify-between gap-2">
                <span>{honor.title}</span>
                {honor.link ? <span aria-hidden="true">↗</span> : null}
              </span>
              <span className="mt-4 flex items-baseline gap-2">
                <span className="bp-display text-5xl font-semibold tracking-[-0.02em]">{r.value}</span>
                {r.unit ? <span className="bp-mono text-xs text-(--bp-ink-3)">{r.unit}</span> : null}
              </span>
              {r.note ? <span className="mt-2 block text-sm leading-snug text-(--bp-ink-2)">{r.note}</span> : null}
            </>
          );
          return (
            <li key={honor.title} className="bg-(--bp-paper-raised)">
              {honor.link ? (
                <a
                  href={honor.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block h-full p-5 transition-colors hover:bg-(--bp-wash) hover:text-(--bp-redline)"
                >
                  {body}
                  <span className="sr-only"> (opens profile in a new tab)</span>
                </a>
              ) : (
                <div className="h-full p-5">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </Service>
  );
}

/** Sheet 05: the stack as a bill of materials. */
export function BillOfMaterials() {
  const rows = [
    { item: "Languages", parts: profile.skills.languages },
    { item: "Infrastructure", parts: profile.skills.infrastructure },
    { item: "Cloud", parts: profile.skills.cloud },
    { item: "Interests", parts: profile.interests },
  ];

  return (
    <Service
      id="stack"
      index="05"
      address="deps/stack"
      title="Bill of materials"
      lede="What the work above is built from."
    >
      <div className="overflow-x-auto">
        <table className="bp-mono w-full border-collapse border border-(--bp-ink) bg-(--bp-paper-raised) text-sm">
          <caption className="sr-only">Languages, infrastructure, cloud platforms and interests</caption>
          <thead>
            <tr className="border-b border-(--bp-ink)">
              <th scope="col" className="bp-label hidden w-14 border-r border-(--bp-line) px-3 py-2 text-left font-medium sm:table-cell">
                Item
              </th>
              <th scope="col" className="bp-label w-32 sm:w-40 border-r border-(--bp-line) px-3 py-2 text-left font-medium">
                Group
              </th>
              <th scope="col" className="bp-label px-3 py-2 text-left font-medium">
                Parts
              </th>
              <th scope="col" className="bp-label hidden w-14 border-l border-(--bp-line) px-3 py-2 text-right font-medium sm:table-cell">
                Qty
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={row.item} className="border-b border-(--bp-line-soft) last:border-b-0">
                <td className="hidden border-r border-(--bp-line) px-3 py-3 align-top text-(--bp-ink-3) sm:table-cell">{String(i + 1).padStart(2, "0")}</td>
                <th scope="row" className="border-r border-(--bp-line) px-3 py-3 text-left align-top font-medium">
                  {row.item}
                </th>
                <td className="px-3 py-3 leading-relaxed text-(--bp-ink-2)">{row.parts.join(" · ")}</td>
                <td className="hidden border-l border-(--bp-line) px-3 py-3 text-right align-top text-(--bp-ink-3) sm:table-cell">{row.parts.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Service>
  );
}
