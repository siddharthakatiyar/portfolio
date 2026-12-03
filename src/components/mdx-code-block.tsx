"use client";

import { createPortal } from "react-dom";
import { CopyButton } from "./copy-button";
import { useDomSnapshot } from "@/lib/use-dom-snapshot";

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
  const blocks = useDomSnapshot(readCodeBlocks, EMPTY_BLOCKS);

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
