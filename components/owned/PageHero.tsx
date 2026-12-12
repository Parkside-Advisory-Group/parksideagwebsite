import type { ReactNode } from "react";
import { Lanterns } from "./Lanterns";

interface PageHeroProps {
  id: string;
  eyebrow: string;
  title: ReactNode;
  sub?: ReactNode;
  actions?: ReactNode;
  /** Right-hand panel on desktop; drops below the copy on mobile. */
  aside?: ReactNode;
  children?: ReactNode;
  tone?: "wine" | "amber";
  size?: "xl" | "lg";
}

/** The dark opening for every inner page: lanterns, grain, one big line. */
export function PageHero({ id, eyebrow, title, sub, actions, aside, children, tone = "wine", size = "xl" }: PageHeroProps) {
  return (
    <section className={`px-night px-pagehero ${aside ? "has-aside" : ""}`} aria-labelledby={id}>
      <Lanterns tone={tone} />
      <div className="px-wrap px-pagehero-grid">
        <header className="px-pagehero-copy">
          <p className="px-eyebrow light">{eyebrow}</p>
          <h1 id={id} className={`px-title ${size === "xl" ? "is-xl" : ""}`}>
            {title}
          </h1>
          {sub ? <p className="px-sub">{sub}</p> : null}
          {actions ? <div className="px-actions">{actions}</div> : null}
        </header>
        {aside ? <div className="px-pagehero-aside">{aside}</div> : null}
      </div>
      {children}
    </section>
  );
}
