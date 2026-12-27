"use client";
import { useEffect, useRef } from "react";

/**
 * Moves everything that follows the scroll, in one pass a frame:
 * data-depth   layers drift against the page (0 stands still on the screen, 1 goes with it)
 * The dial in the corner shows how fast the page is being driven, against the limit of the section (data-limit).
 */
export default function Drive() {
  const needle = useRef<SVGGElement>(null), number = useRef<HTMLSpanElement>(null), sign = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const layers = [...document.querySelectorAll<HTMLElement>("[data-depth]")];
    const zones = [...document.querySelectorAll<HTMLElement>("[data-limit]")];
    let last = scrollY, time = performance.now(), speed = 0, shown = -1, frame = 0;

    const move = (now: number) => {
      const dt = Math.max(1, now - time), y = scrollY, h = innerHeight;
      const pace = Math.min(180, (Math.abs(y - last) / dt) * 55);
      speed += (pace - speed) * Math.min(1, dt / (pace > speed ? 140 : 420));
      last = y; time = now;

      if (!still.matches) {
        for (const l of layers) {
          const home = l.parentElement!.getBoundingClientRect();
          if (home.bottom < -h || home.top > h * 2) continue;
          l.style.transform = `translate3d(0, ${(-home.top * (1 - Number(l.dataset.depth))).toFixed(1)}px, 0)`;
        }
      }
      const v = Math.round(speed);
      if (v !== shown) {
        shown = v;
        needle.current?.setAttribute("transform", `rotate(${-120 + (v / 180) * 240} 60 60)`);
        if (number.current) number.current.textContent = String(v);
      }
      let limit = "60";
      for (const z of zones) if (z.getBoundingClientRect().top < h * 0.55) limit = z.dataset.limit!;
      if (sign.current && sign.current.textContent !== limit) sign.current.textContent = limit;
      if (sign.current) sign.current.dataset.over = String(v > Number(limit));
      frame = requestAnimationFrame(move);
    };
    frame = requestAnimationFrame(move);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div className="dial" aria-hidden="true">
      <span className="limit" ref={sign}>60</span>
      <svg viewBox="0 0 120 120">
        <path d="M16.7 85 A50 50 0 1 1 103.3 85" className="arc" />
        <path d="M107.5 44.5 A50 50 0 0 1 103.3 85" className="arc red" />
        <g ref={needle} transform="rotate(-120 60 60)"><path d="M60 62 V16" className="needle" /></g>
      </svg>
      <span className="speed" ref={number}>0</span>
      <span className="unit">km/saat</span>
    </div>
  );
}
