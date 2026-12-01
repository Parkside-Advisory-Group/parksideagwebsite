"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** A slow vertical shift on the hero photograph. Transform only, and only while scrolling. */
export function HeroShift({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!node || reduce.matches) return;

    let frame = 0;
    const paint = () => {
      const shift = Math.min(window.scrollY, 520) * 0.16;
      node.style.transform = `translate3d(0, ${shift}px, 0) scale(1.06)`;
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div className="hero-photo" ref={ref}>
      {children}
    </div>
  );
}

/** One-shot rise as a section enters. Transform only, so type stays readable. */
export function RevealOnScroll() {
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const nodes = document.querySelectorAll<HTMLElement>(".cine-band, .trust-strip");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.2 },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return null;
}
