"use client";

import { useEffect, useRef } from "react";
import { Terminal } from "@/components/terminal/terminal";

/**
 * The original interactive shell (boot sequence, filesystem, easter eggs),
 * loaded only when someone runs `shell` from the prompt.
 */
export function ShellPanel({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.querySelector<HTMLInputElement>("input[type='text']")?.focus();
  }, []);

  return (
    <div
      ref={ref}
      className="ht-shell"
      role="dialog"
      aria-label="Interactive shell"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          onClose();
        }
      }}
    >
      <div className="ht-shell-bar">
        <span>interactive shell: type help, Esc closes</span>
        <button type="button" className="ht-shell-close" onClick={onClose}>
          close
        </button>
      </div>
      <Terminal />
    </div>
  );
}
