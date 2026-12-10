"use client";

import { useEffect } from "react";

/**
 * One gesture, one screen. Where the deck pins (wide, tall enough, motion allowed), CSS
 * mandatory snapping alone can trap a short trackpad swipe (it snaps back to where it was) and
 * lets a long one skip cards. So there, script takes over stepping: each wheel or trackpad
 * gesture, and each PageDown / PageUp / Space / arrow press, moves exactly one snap point.
 * Snap points are the chapters and the pinned markers ([data-snap]), plus the end of a chapter
 * that is taller than a screen, plus the bottom of the page (the footer).
 *
 * Without script, or when the media query does not match, CSS snapping is untouched.
 */
const HEADER = 56;
const QUIET_MS = 200;
const THRESHOLD = 24;

function snapPoints(): number[] {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const screen = window.innerHeight - HEADER;
  const points = new Set<number>([0, max]);
  document.querySelectorAll<HTMLElement>("[data-snap]").forEach((el) => {
    const rect = el.getBoundingClientRect();
    const top = Math.round(rect.top + y - HEADER);
    points.add(Math.min(max, Math.max(0, top)));
    if (rect.height > screen + 8) points.add(Math.min(max, Math.round(top + rect.height - screen)));
  });
  return [...points].sort((a, b) => a - b);
}

function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  if (!el) return false;
  return !!el.closest("input, textarea, select, [contenteditable=''], [contenteditable='true'], [role='dialog']");
}

export function useDeckStepper(query: string) {
  useEffect(() => {
    const media = window.matchMedia(query);
    const root = document.documentElement;
    let active = false;
    let animatingTo: number | null = null;
    let settleTimer = 0;
    let lastWheel = 0;
    let lastAbs = 0;
    let acc = 0;
    let spent = false; // this gesture already moved a step

    const go = (dir: 1 | -1 | "home" | "end") => {
      const points = snapPoints();
      const from = animatingTo ?? window.scrollY;
      let target: number | undefined;
      if (dir === "home") target = points[0];
      else if (dir === "end") target = points[points.length - 1];
      else if (dir === 1) target = points.find((p) => p > from + 2);
      else target = [...points].reverse().find((p) => p < from - 2);
      if (target === undefined) return;
      animatingTo = target;
      window.scrollTo({ top: target, behavior: "smooth" });
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => (animatingTo = null), 900);
    };

    const onScrollEnd = () => {
      if (animatingTo !== null && Math.abs(window.scrollY - animatingTo) < 2) {
        window.clearTimeout(settleTimer);
        settleTimer = window.setTimeout(() => (animatingTo = null), 60);
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (!active || e.ctrlKey || e.defaultPrevented) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (isTyping(e.target)) return;
      e.preventDefault();
      const now = performance.now();
      const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1);
      const abs = Math.abs(delta);
      // A new gesture: a pause in the stream, a change of direction, or a fresh push that is
      // clearly stronger than the decaying momentum before it.
      const fresh = now - lastWheel > QUIET_MS || Math.sign(delta) !== Math.sign(acc) || abs > lastAbs * 2 + 8;
      lastWheel = now;
      lastAbs = abs;
      if (fresh) {
        acc = 0;
        spent = false;
      }
      if (spent || animatingTo !== null) return;
      acc += delta;
      if (Math.abs(acc) >= THRESHOLD) {
        spent = true;
        go(acc > 0 ? 1 : -1);
      }
    };

    const onKey = (e: KeyboardEvent) => {
      if (!active || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (isTyping(e.target)) return;
      const t = e.target as HTMLElement | null;
      const onControl = !!t?.closest("a, button, summary, [role='button']");
      let dir: 1 | -1 | "home" | "end" | null = null;
      switch (e.key) {
        case "PageDown":
        case "ArrowDown":
          dir = 1;
          break;
        case "PageUp":
        case "ArrowUp":
          dir = -1;
          break;
        case " ":
          if (onControl) return; // Space activates the focused control
          dir = e.shiftKey ? -1 : 1;
          break;
        case "Home":
          dir = "home";
          break;
        case "End":
          dir = "end";
          break;
      }
      if (dir === null) return;
      e.preventDefault();
      if (e.repeat && animatingTo !== null) return;
      go(dir);
    };

    const sync = () => {
      active = media.matches;
      if (active) root.dataset.deckStepper = "on";
      else delete root.dataset.deckStepper;
    };

    sync();
    media.addEventListener("change", sync);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    window.addEventListener("scrollend", onScrollEnd);
    return () => {
      media.removeEventListener("change", sync);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scrollend", onScrollEnd);
      window.clearTimeout(settleTimer);
      delete root.dataset.deckStepper;
    };
  }, [query]);
}
