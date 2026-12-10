"use client";

import { useEffect } from "react";

/** One-shot rise for `.px-reveal` blocks as they enter. Reduced motion shows everything at once. */
export function Reveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;
    const nodes = Array.from(document.querySelectorAll<HTMLElement>(".px-reveal:not(.is-in)"));
    const viewport = window.innerHeight;
    // Anything already on screen stays put, so nothing above the fold flickers.
    nodes.forEach((node) => {
      if (node.getBoundingClientRect().top < viewport * 0.9) node.classList.add("is-in");
    });
    root.classList.add("px-motion");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    nodes.forEach((node) => {
      if (!node.classList.contains("is-in")) observer.observe(node);
    });
    return () => observer.disconnect();
  }, []);

  return null;
}
