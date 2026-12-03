"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";

export function Comments() {
  const { resolvedTheme } = useTheme();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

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
  }, [resolvedTheme]);

  return <div ref={ref} className="mt-16" />;
}
