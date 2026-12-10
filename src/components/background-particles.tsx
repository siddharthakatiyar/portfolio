"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";

/**
 * Long-form pages stay calm: no particles on posts, notes or project case studies.
 * The homepage paints its own opaque console background, so they would only cost CPU there.
 */
const QUIET = /^\/$|^\/(blog|notes|projects)\/[^/]+/;

const MAX_PARTICLES = 60;
const LINK_DISTANCE = 140;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

export function BackgroundParticles() {
  const pathname = usePathname();
  const { resolvedTheme } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const quiet = QUIET.test(pathname);

  useEffect(() => {
    if (quiet) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;

    const rgb = resolvedTheme === "dark" ? "255, 255, 255" : "0, 0, 0";
    const fine = window.matchMedia("(pointer: fine)").matches;
    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let raf = 0;
    let running = false;
    const mouse = { x: -1e4, y: -1e4 };

    const seed = () => {
      // Fewer particles on small screens; capped so the O(n^2) link pass stays cheap.
      const count = Math.min(MAX_PARTICLES, Math.floor((width * height) / 25000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: Math.random() * 0.5 - 0.25,
        vy: Math.random() * 0.5 - 0.25,
        r: Math.random() * 2 + 0.5,
      }));
    };

    const resize = () => {
      // Mobile URL-bar show/hide fires resize with only the height changing. Ignore it.
      if (canvas.width && window.innerWidth === width) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      seed();
    };

    const frame = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        if (p.x > width || p.x < 0) p.vx = -p.vx;
        if (p.y > height || p.y < 0) p.vy = -p.vy;
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 120) {
          const force = (120 - dist) / 120;
          p.x -= (dx / dist) * force * 3;
          p.y -= (dy / dist) * force * 3;
        }
        p.x += p.vx;
        p.y += p.vy;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, 0.4)`;
        ctx.fill();
      }
      const max = LINK_DISTANCE * LINK_DISTANCE;
      ctx.lineWidth = 1;
      for (let a = 0; a < particles.length; a++) {
        for (let b = a + 1; b < particles.length; b++) {
          const d = (particles[a].x - particles[b].x) ** 2 + (particles[a].y - particles[b].y) ** 2;
          if (d < max) {
            ctx.strokeStyle = `rgba(${rgb}, ${(1 - d / max) * 0.25})`;
            ctx.beginPath();
            ctx.moveTo(particles[a].x, particles[a].y);
            ctx.lineTo(particles[b].x, particles[b].y);
            ctx.stroke();
          }
        }
      }
      if (running) raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    const onVisibility = () => (document.hidden ? stop() : start());
    const onMove = (event: MouseEvent) => {
      mouse.x = event.clientX;
      mouse.y = event.clientY;
    };
    const onLeave = () => {
      mouse.x = mouse.y = -1e4;
    };
    const onReduce = () => {
      if (reduced.matches) {
        stop();
        ctx.clearRect(0, 0, width, height);
      } else start();
    };

    resize();
    start();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    reduced.addEventListener("change", onReduce);
    if (fine) {
      window.addEventListener("mousemove", onMove);
      document.addEventListener("mouseleave", onLeave);
    }
    return () => {
      stop();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      reduced.removeEventListener("change", onReduce);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [quiet, resolvedTheme]);

  if (quiet) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none opacity-70 -z-10"
    />
  );
}
