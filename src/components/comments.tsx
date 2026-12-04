"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";

export function Comments() {
  const { resolvedTheme } = useTheme();
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  // Giscus is heavy (iframe + third-party script): load it only when the reader scrolls close.
  useEffect(() => {
    const node = ref.current;
    if (!node || near) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "600px 0px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [near]);

  useEffect(() => {
    const node = ref.current;
    if (!node || !near) return;

    // Clear existing comments if theme changes
    node.innerHTML = "";

    const script = document.createElement("script");
    script.src = "https://giscus.app/client.js";
    script.setAttribute("data-repo", "siddharthakatiyar/blog-comments");
    script.setAttribute("data-repo-id", "R_kgDOSR16Gg");
    script.setAttribute("data-category", "Ideas");
    script.setAttribute("data-category-id", "DIC_kwDOSR16Gs4C8Il-");
    script.setAttribute("data-mapping", "pathname");
    script.setAttribute("data-strict", "0");
    script.setAttribute("data-reactions-enabled", "1");
    script.setAttribute("data-emit-metadata", "0");
    script.setAttribute("data-input-position", "bottom");
    script.setAttribute("data-theme", resolvedTheme === "dark" ? "dark" : "light");
    script.setAttribute("data-lang", "en");
    script.crossOrigin = "anonymous";
    script.async = true;

    node.appendChild(script);

    return () => {
      node.innerHTML = "";
    };
  }, [resolvedTheme, near]);

  return <section ref={ref} className="mt-16 min-h-24" aria-label="Comments" />;
}
