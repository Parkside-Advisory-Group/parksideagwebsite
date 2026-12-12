"use client";

import { useEffect, useRef } from "react";

/**
 * Ambient light for dark sections: three slow lanterns, a grain layer and a soft glow that follows
 * the pointer. Decorative only. Pointer tracking is off for touch and for reduced motion.
 */
export function Lanterns({ tone = "wine" }: { tone?: "wine" | "amber" }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    const host = node?.parentElement;
    if (!node || !host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    let frame = 0;
    let x = 0.7;
    let y = 0.3;
    const onMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      x = (event.clientX - rect.left) / rect.width;
      y = (event.clientY - rect.top) / rect.height;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        node.style.setProperty("--px-mx", `${(x * 100).toFixed(1)}%`);
        node.style.setProperty("--px-my", `${(y * 100).toFixed(1)}%`);
        node.dataset.live = "true";
      });
    };
    host.addEventListener("pointermove", onMove);
    return () => {
      host.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={ref} className="px-lanterns" data-tone={tone} aria-hidden="true">
      <span />
      <span />
      <span />
      <i className="px-lantern-follow" />
      <b className="px-grain" />
    </div>
  );
}
