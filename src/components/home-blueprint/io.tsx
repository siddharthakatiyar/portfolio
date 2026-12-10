import { Newsletter } from "@/components/newsletter";
import { profile } from "@/content";
import { Service } from "./primitives";

/** Sheet 06: inputs and outputs. The newsletter is the one write path; the rest are read ports. */
export function IoPorts() {
  const ports = [
    { label: "Email", href: `mailto:${profile.email}`, proto: "smtp" },
    { label: "GitHub", href: profile.social.github, proto: "https", external: true },
    { label: "LinkedIn", href: profile.social.linkedin, proto: "https", external: true },
    { label: "X", href: profile.social.x, proto: "https", external: true },
    { label: "RSS", href: "/rss.xml", proto: "xml" },
    { label: "Résumé", href: profile.resumePath, proto: "pdf" },
  ];

  return (
    <Service
      id="io"
      index="06"
      address="io/contact"
      title="Inputs & outputs"
      lede="Subscribe for new posts by email, or open a port. No spam, ever."
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <section id="newsletter" aria-labelledby="newsletter-heading" className="bp-box bp-crop scroll-mt-24 p-5 md:p-8">
          <p className="bp-label">write · subscribe</p>
          <h3 id="newsletter-heading" className="bp-display mt-2 text-3xl font-semibold">
            New posts, by email.
          </h3>
          <p className="mt-2 max-w-md text-(--bp-ink-2) leading-relaxed">
            Notes on backend systems, infrastructure and the tooling behind AI coding agents.
          </p>
          <div className="mt-6">
            <Newsletter source="home" />
          </div>
        </section>

        <ul className="grid grid-cols-2 gap-px self-start border border-(--bp-line) bg-(--bp-line)" aria-label="Contact and feeds">
          {ports.map((port) => (
            <li key={port.label} className="bg-(--bp-paper-raised)">
              <a
                href={port.href}
                {...(port.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="group flex min-h-16 items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-(--bp-wash)"
              >
                <span>
                  <span className="bp-mono block text-[0.6875rem] text-(--bp-ink-3)">{port.proto}://</span>
                  <span className="bp-display block text-lg font-semibold group-hover:text-(--bp-redline)">{port.label}</span>
                </span>
                <span aria-hidden="true" className="bp-mono text-(--bp-ink-3) group-hover:text-(--bp-redline)">
                  {port.external ? "↗" : "→"}
                </span>
                {port.external ? <span className="sr-only"> (opens in a new tab)</span> : null}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </Service>
  );
}
