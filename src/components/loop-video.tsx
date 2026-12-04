"use client";

import { useEffect, useRef, useState } from "react";

interface LoopVideoProps {
  src: string;
  poster: string;
  alt: string;
  width: number;
  height: number;
}

/**
 * Replaces an animated GIF: a muted, looping, inline video that stays still
 * (with controls) for visitors who prefer reduced motion.
 */
export function LoopVideo({ src, poster, alt, width, height }: LoopVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      setReduced(query.matches);
      if (query.matches) ref.current?.pause();
      else ref.current?.play().catch(() => undefined);
    };
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      width={width}
      height={height}
      aria-label={alt}
      muted
      loop
      playsInline
      autoPlay={!reduced}
      controls={reduced}
      preload="metadata"
      style={{ width: "100%", height: "auto" }}
      className="rounded-xl border border-border my-8"
    />
  );
}
