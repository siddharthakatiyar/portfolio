"use client";

import { useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { CopyButton } from "./copy-button";

type CodeBlockTarget = { element: Element; text: string };

const EMPTY_BLOCKS: CodeBlockTarget[] = [];

function readCodeBlocks(): CodeBlockTarget[] {
  return Array.from(
    document.querySelectorAll("figure[data-rehype-pretty-code-figure]"),
  ).map((figure) => {
    const pre = figure.querySelector("pre");
    const text = pre?.textContent || figure.textContent || "";
    return { element: figure, text };
  });
}

export function MDXCodeBlock() {
  const cache = useRef<CodeBlockTarget[] | null>(null);

  const blocks = useSyncExternalStore(
    () => () => {},
    () => {
      if (cache.current === null) {
        cache.current = readCodeBlocks();
      }
      return cache.current;
    },
    () => EMPTY_BLOCKS,
  );

  if (blocks.length === 0) return null;

  return (
    <>
      {blocks.map((block, index) =>
        createPortal(
          <div className="absolute top-3 right-3 z-10">
            <CopyButton text={block.text} />
          </div>,
          block.element,
          String(index),
        ),
      )}
    </>
  );
}
