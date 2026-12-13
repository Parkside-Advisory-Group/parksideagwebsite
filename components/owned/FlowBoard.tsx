"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { track } from "@vercel/analytics";
import {
  type FlowCounts,
  type FlowEvent,
  type FlowState,
  STATION_NAMES,
  STATION_ORDER,
  STATION_T,
  CUT_LIFETIME_S,
  WEAK_STATIONS,
  countFlow,
  createFlow,
  giveOwner,
  setMethod,
  stepFlow,
} from "../../lib/flow/sim";

interface Point {
  x: number;
  y: number;
}

interface Layout {
  width: number;
  height: number;
  controls: Point[];
  cardW: number;
  cardH: number;
  font: number;
}

const WIDE: Layout = {
  width: 780,
  height: 470,
  controls: [
    { x: -30, y: 400 },
    { x: 100, y: 340 },
    { x: 240, y: 170 },
    { x: 390, y: 280 },
    { x: 530, y: 330 },
    { x: 660, y: 160 },
    { x: 810, y: 90 },
  ],
  cardW: 98,
  cardH: 30,
  font: 13,
};

const XL: Layout = {
  width: 1100,
  height: 500,
  controls: [
    { x: -40, y: 420 },
    { x: 130, y: 360 },
    { x: 330, y: 170 },
    { x: 540, y: 300 },
    { x: 760, y: 360 },
    { x: 930, y: 150 },
    { x: 1140, y: 90 },
  ],
  cardW: 104,
  cardH: 32,
  font: 14,
};

const TALL: Layout = {
  width: 480,
  height: 700,
  controls: [
    { x: 240, y: -40 },
    { x: 92, y: 110 },
    { x: 388, y: 240 },
    { x: 96, y: 390 },
    { x: 388, y: 530 },
    { x: 240, y: 650 },
    { x: 240, y: 760 },
  ],
  cardW: 124,
  cardH: 40,
  font: 17,
};

const SAMPLES = 400;
/** On the phone board, at most this many stalled cards stack at one station. */
const TALL_STACK_MAX = 3;
const COLORS = {
  paper: "#f3f1ec",
  amber: "#e0a23a",
  wine: "#7a1f2b",
  crimson: "#e0525a",
  ink: "#141311",
};

function catmull(points: Point[], samples: number): Point[] {
  const out: Point[] = [];
  const segments = points.length - 3;
  for (let i = 0; i <= samples; i += 1) {
    const u = (i / samples) * segments;
    const s = Math.min(Math.floor(u), segments - 1);
    const t = u - s;
    const [p0, p1, p2, p3] = [points[s], points[s + 1], points[s + 2], points[s + 3]];
    const t2 = t * t;
    const t3 = t2 * t;
    out.push({
      x: 0.5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
      y: 0.5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
    });
  }
  return out;
}

/** Arc-length table so t moves at an even pace along the road. */
function buildRoad(layout: Layout) {
  const pts = catmull(layout.controls, SAMPLES);
  const lengths = [0];
  for (let i = 1; i < pts.length; i += 1) {
    lengths.push(lengths[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  }
  const total = lengths[lengths.length - 1];
  const at = (t: number): Point => {
    const target = Math.max(0, Math.min(1, t)) * total;
    let lo = 0;
    let hi = lengths.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (lengths[mid] < target) lo = mid + 1;
      else hi = mid;
    }
    const i = Math.max(1, lo);
    const span = lengths[i] - lengths[i - 1] || 1;
    const f = (target - lengths[i - 1]) / span;
    return { x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * f, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * f };
  };
  return { pts, at };
}

interface Mote {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

interface FlowBoardProps {
  /** Start with the method on or off. */
  startOn?: boolean;
  /** Short label for analytics. */
  location: string;
  compact?: boolean;
}

/**
 * The Flow Board: a small living firm drawn in code. Jobs move through Map, Cut, Chase and Check.
 * With the method on, wasted steps are cut before AI touches the work. Switch it off and watch work stall.
 */
export function FlowBoard({ startOn = false, location, compact = false }: FlowBoardProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [initialFlow] = useState<FlowState>(() => createFlow(startOn));
  const flowRef = useRef<FlowState>(initialFlow);
  const hitsRef = useRef<Array<{ id: number; x: number; y: number; w: number; h: number }>>([]);
  const drawRef = useRef<() => void>(() => undefined);
  const [methodOn, setMethodOn] = useState(startOn);
  const [counts, setCounts] = useState<FlowCounts>(() => countFlow(initialFlow));
  const [events, setEvents] = useState<FlowEvent[]>(() => initialFlow.events.slice());
  const [clock, setClock] = useState("08:00");

  const sync = useCallback(() => {
    const flow = flowRef.current;
    setCounts(countFlow(flow));
    setEvents(flow.events.slice());
    const minutes = Math.floor(flow.clockMinutes) % 1440;
    setClock(`${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let layout = WIDE;
    let road = buildRoad(layout);
    let scale = 1;
    let dpr = 1;
    let backdrop: HTMLCanvasElement | null = null;
    let motes: Mote[] = [];
    const family = getComputedStyle(canvas).fontFamily || "sans-serif";

    const makeMotes = () => {
      let seed = 42;
      const r = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
      };
      motes = Array.from({ length: 46 }, () => ({
        x: r() * layout.width,
        y: r() * layout.height,
        r: 0.6 + r() * 1.8,
        phase: r() * Math.PI * 2,
        speed: 0.15 + r() * 0.4,
      }));
    };

    const paintBackdrop = () => {
      backdrop = document.createElement("canvas");
      backdrop.width = canvas.width;
      backdrop.height = canvas.height;
      const b = backdrop.getContext("2d");
      if (!b) return;
      b.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
      // Blueprint dots
      b.fillStyle = "rgba(243, 241, 236, 0.07)";
      const gap = layout === TALL ? 30 : 28;
      for (let x = gap / 2; x < layout.width; x += gap) {
        for (let y = gap / 2; y < layout.height; y += gap) {
          b.beginPath();
          b.arc(x, y, 1, 0, Math.PI * 2);
          b.fill();
        }
      }
      // Road bed
      const trace = (width: number, style: string) => {
        b.beginPath();
        road.pts.forEach((p, i) => (i ? b.lineTo(p.x, p.y) : b.moveTo(p.x, p.y)));
        b.lineWidth = width;
        b.lineCap = "round";
        b.lineJoin = "round";
        b.strokeStyle = style;
        b.stroke();
      };
      trace(46, "rgba(243, 241, 236, 0.05)");
      trace(30, "rgba(10, 9, 8, 0.55)");
      trace(2, "rgba(224, 162, 58, 0.18)");
    };

    const resize = () => {
      const width = wrap.clientWidth;
      // A hidden or collapsed board has nothing to paint yet.
      if (width <= 0) return;
      const nextLayout = width < 560 ? TALL : width >= 960 ? XL : WIDE;
      if (nextLayout !== layout) {
        layout = nextLayout;
        road = buildRoad(layout);
      }
      scale = width / layout.width;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.style.height = `${layout.height * scale}px`;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(layout.height * scale * dpr);
      makeMotes();
      paintBackdrop();
      draw(0);
    };

    let time = 0;
    const draw = (elapsed: number) => {
      const flow = flowRef.current;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (backdrop && backdrop.width > 0 && backdrop.height > 0) ctx.drawImage(backdrop, 0, 0);
      ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);

      // Moving center line
      ctx.save();
      ctx.beginPath();
      road.pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      if (flow.methodOn) {
        ctx.strokeStyle = "rgba(224, 162, 58, 0.08)";
        ctx.lineWidth = 14;
        ctx.stroke();
      }
      ctx.setLineDash([10, 16]);
      ctx.lineDashOffset = -time * (flow.methodOn ? 34 : 8);
      ctx.strokeStyle = flow.methodOn ? "rgba(224, 162, 58, 0.55)" : "rgba(243, 241, 236, 0.16)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      // Motes: warm dust in the air
      for (const m of motes) {
        const twinkle = 0.35 + 0.35 * Math.sin(m.phase + time * m.speed * 3);
        const y = (m.y - time * m.speed * 6 + layout.height) % layout.height;
        ctx.fillStyle = `rgba(224, 162, 58, ${twinkle * 0.5})`;
        ctx.beginPath();
        ctx.arc(m.x + Math.sin(time * m.speed + m.phase) * 6, y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Stations
      STATION_ORDER.forEach((id, index) => {
        const p = road.at(STATION_T[id]);
        const weak = !flow.methodOn && WEAK_STATIONS.includes(id);
        const pulse = 0.5 + 0.5 * Math.sin(time * 2 + index);
        const halo = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, 70);
        halo.addColorStop(0, weak ? "rgba(224, 82, 90, 0.28)" : `rgba(224, 162, 58, ${0.22 + pulse * 0.12})`);
        halo.addColorStop(1, "rgba(224, 162, 58, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 70, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.setLineDash([3, 7]);
        ctx.lineDashOffset = -time * (weak ? 4 : 18) - index * 5;
        ctx.strokeStyle = weak ? "rgba(224, 82, 90, 0.45)" : "rgba(224, 162, 58, 0.5)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 32 + pulse * 2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        ctx.beginPath();
        ctx.arc(p.x, p.y, 22, 0, Math.PI * 2);
        ctx.fillStyle = COLORS.ink;
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = weak ? "rgba(224, 82, 90, 0.85)" : COLORS.amber;
        ctx.stroke();

        ctx.fillStyle = weak ? COLORS.crimson : COLORS.amber;
        ctx.font = `700 ${layout.font + 1}px ${family}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(weak ? "?" : String(index + 1).padStart(2, "0"), p.x, p.y + 1);

      });

      // Jobs
      const hits: typeof hitsRef.current = [];
      const queue = new Map<number, number>();
      const placed: Array<{ x: number; y: number }> = [];
      const ordered = flow.jobs.slice().sort((a, b) => (a.state === "stalled" ? -1 : 0) - (b.state === "stalled" ? -1 : 0) || b.t - a.t);
      for (const job of ordered) {
        const p = road.at(job.t);
        if (layout === TALL && job.state !== "stalled") {
          // The phone board keeps moving work as lanterns on the road; only stalled jobs get name cards.
          ctx.globalAlpha = Math.max(0, job.fade);
          const r = job.state === "quiet" ? 5 : 8;
          const lantern = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, r * 3.2);
          lantern.addColorStop(0, job.state === "quiet" ? "rgba(120, 120, 120, 0.35)" : "rgba(224, 162, 58, 0.45)");
          lantern.addColorStop(1, "rgba(224, 162, 58, 0)");
          ctx.fillStyle = lantern;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r * 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fillStyle = job.state === "quiet" ? "rgba(90, 90, 90, 0.8)" : job.checked ? COLORS.amber : job.owner ? COLORS.wine : COLORS.paper;
          ctx.fill();
          if (job.owner && job.state !== "quiet") {
            ctx.lineWidth = 2;
            ctx.strokeStyle = COLORS.amber;
            ctx.stroke();
          }
          if (job.flash < 0.9 && job.state === "moving" && job.passed >= 0) {
            const k = job.flash / 0.9;
            ctx.strokeStyle = "rgba(224, 162, 58, " + (1 - k) + ")";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 10 + k * 30, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
          continue;
        }
        const h = layout.cardH;
        ctx.font = `700 ${layout.font}px ${family}`;
        const labelText = job.state === "stalled" ? `${job.label} !` : job.label;
        const hasBadge = Boolean(job.owner) && job.state !== "quiet";
        const w = Math.max(layout.cardW * 0.8, ctx.measureText(labelText).width + h * 0.9 + (hasBadge ? h - 2 : 0));
        let up = job.id % 2 === 0;
        let lift = 18;
        let slot = 0;
        if (job.state === "stalled") {
          // Stalled work piles up at the station, one card above the next.
          slot = queue.get(job.passed) ?? 0;
          queue.set(job.passed, slot + 1);
          up = true;
          lift = 30 + slot * (h + 8);
          if (layout === TALL && slot >= TALL_STACK_MAX) continue;
        } else {
          // Keep cards from sitting on top of each other: try the other side, then lift.
          const clash = (u: boolean, l: number) => {
            const cy = u ? p.y - h - l : p.y + l;
            return placed.some((q) => Math.abs(q.x - (p.x - w / 2)) < w + 6 && Math.abs(q.y - cy) < h + 4);
          };
          if (clash(up, lift)) {
            if (!clash(!up, lift)) up = !up;
            else {
              let tries = 0;
              while (clash(up, lift) && tries < 3) {
                lift += h + 6;
                tries += 1;
              }
            }
          }
        }
        let x = p.x - w / 2;
        if (layout === TALL && job.state === "stalled") {
          // On the tall board, stalls pile up toward the middle so names stay readable.
          x = p.x < layout.width / 2 ? p.x + 30 : p.x - w - 30;
        }
        let y = up ? p.y - h - lift : p.y + lift;
        if (layout === TALL && job.state === "stalled") {
          // A short column beside the station, centered on it, so stalls never climb into the stage above.
          y = p.y - h / 2 + (slot - 1) * (h + 8);
        }
        placed.push({ x, y });
        const alpha = job.fade;
        ctx.globalAlpha = Math.max(0, alpha);

        // Tether to the road
        ctx.strokeStyle = "rgba(243, 241, 236, 0.18)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(x + w / 2, up ? y + h : y);
        ctx.stroke();
        ctx.fillStyle = job.state === "stalled" ? COLORS.crimson : COLORS.amber;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fill();

        // Lantern glow
        const glow = ctx.createRadialGradient(x + w / 2, y + h / 2, 2, x + w / 2, y + h / 2, w * 0.8);
        const stalledPulse = 0.5 + 0.5 * Math.sin(time * 5 + job.id);
        glow.addColorStop(0, job.state === "stalled" ? `rgba(224, 82, 90, ${0.18 + stalledPulse * 0.2})` : "rgba(224, 162, 58, 0.16)");
        glow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = glow;
        ctx.fillRect(x - w * 0.4, y - h, w * 1.8, h * 3);

        roundRect(ctx, x, y, w, h, h / 2);
        if (job.state === "stalled") {
          ctx.fillStyle = "#2b1215";
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = `rgba(224, 82, 90, ${0.6 + stalledPulse * 0.4})`;
          ctx.stroke();
        } else if (job.state === "quiet") {
          ctx.fillStyle = "rgba(90, 90, 90, 0.5)";
          ctx.fill();
        } else {
          ctx.fillStyle = job.state === "done" ? "rgba(224, 162, 58, 0.9)" : COLORS.paper;
          ctx.fill();
        }

        ctx.font = `700 ${layout.font}px ${family}`;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillStyle = job.state === "stalled" || job.state === "quiet" ? COLORS.paper : COLORS.ink;
        ctx.fillText(labelText, x + h * 0.45, y + h / 2 + 1);

        // Owner badge
        if (hasBadge && job.owner) {
          const bx = x + w - h / 2;
          const by = y + h / 2;
          ctx.beginPath();
          ctx.arc(bx, by, h / 2 - 4, 0, Math.PI * 2);
          ctx.fillStyle = job.checked ? COLORS.amber : COLORS.wine;
          ctx.fill();
          ctx.fillStyle = job.checked ? COLORS.ink : COLORS.paper;
          ctx.font = `700 ${layout.font - 4}px ${family}`;
          ctx.textAlign = "center";
          ctx.fillText(job.checked ? "✓" : job.owner, bx, by + 1);
        }

        // A ring when a station does its job
        if (job.flash < 0.9 && job.state === "moving" && job.passed >= 0) {
          const k = job.flash / 0.9;
          ctx.strokeStyle = `rgba(224, 162, 58, ${1 - k})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 8 + k * 34, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        if (job.state === "stalled") hits.push({ id: job.id, x, y, w, h });
      }
      hitsRef.current = hits;

      // On the phone board, say how many more are stuck instead of stacking them.
      if (layout === TALL) {
        queue.forEach((count, passed) => {
          if (count <= TALL_STACK_MAX) return;
          const p = road.at(STATION_T[STATION_ORDER[passed]]);
          ctx.font = "700 " + (layout.font - 2) + "px " + family;
          ctx.fillStyle = COLORS.crimson;
          ctx.textAlign = p.x < layout.width / 2 ? "left" : "right";
          ctx.textBaseline = "middle";
          const lx = p.x < layout.width / 2 ? p.x + 34 : p.x - 34;
          ctx.fillText("+" + (count - TALL_STACK_MAX) + " more stuck", lx, p.y + 2 * (layout.cardH + 8) + 4);
        });
      }

      // Cut steps: wasted work peels off the road, struck through, and fades.
      for (const cut of flow.cuts) {
        const k = cut.age / CUT_LIFETIME_S;
        const p = road.at(cut.t);
        const size = layout.font - 2;
        ctx.font = "600 " + size + "px " + family;
        const tw = ctx.measureText(cut.text).width;
        const cw = tw + 20;
        const ch = size + 12;
        let cx = p.x + cut.side * (36 + k * 46) - cw / 2;
        let cy = p.y - ch / 2 - 18 - k * 30 + (cut.side < 0 ? 26 : 0);
        if (layout === TALL) {
          // On the phone board the station name sits to one side; cut steps peel off the other way.
          const labelFont = "700 " + (layout.font + 5) + "px " + family;
          const prevFont = ctx.font;
          ctx.font = labelFont;
          const nameW = ctx.measureText(STATION_NAMES.cut).width;
          ctx.font = prevFont;
          const nameOnLeft =
            p.x < layout.width / 2 ? p.x - 46 - nameW - 12 >= 4 : p.x + 46 + nameW + 12 > layout.width - 4;
          const away = nameOnLeft ? 1 : -1;
          cx = p.x + away * (44 + k * 40) - (away > 0 ? 0 : cw);
          cy = p.y - ch / 2 - 34 - k * 26 + (cut.side < 0 ? ch + 6 : 0);
        }
        ctx.globalAlpha = Math.max(0, 1 - k * k);
        roundRect(ctx, cx, cy, cw, ch, ch / 2);
        ctx.fillStyle = "#2b1215";
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = "rgba(224, 82, 90, 0.85)";
        ctx.stroke();
        ctx.fillStyle = "rgba(243, 241, 236, 0.92)";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(cut.text, cx + cw / 2, cy + ch / 2 + 1);
        const strike = Math.min(1, k * 3);
        ctx.strokeStyle = COLORS.crimson;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx + 8, cy + ch / 2);
        ctx.lineTo(cx + 8 + (cw - 16) * strike, cy + ch / 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Station names sit on top so moving cards never hide them.
      STATION_ORDER.forEach((id, index) => {
        const p = road.at(STATION_T[id]);
        const weak = !flow.methodOn && WEAK_STATIONS.includes(id);
        const size = layout.font + 5;
        ctx.font = `700 ${size}px ${family}`;
        const text = STATION_NAMES[id];
        const tw = ctx.measureText(text).width;
        let lx: number;
        let ly: number;
        if (layout !== TALL) {
          lx = p.x;
          ly = index % 2 === 0 ? p.y + 52 : p.y + 50;
        } else {
          lx = p.x < layout.width / 2 ? p.x - 46 - tw / 2 : p.x + 46 + tw / 2;
          if (lx - tw / 2 - 12 < 4) lx = p.x + 46 + tw / 2;
          if (lx + tw / 2 + 12 > layout.width - 4) lx = p.x - 46 - tw / 2;
          ly = p.y + 2;
        }
        const padX = 12;
        const ph = size + 12;
        roundRect(ctx, lx - tw / 2 - padX, ly - ph / 2, tw + padX * 2, ph, ph / 2);
        ctx.fillStyle = "rgba(15, 14, 13, 0.82)";
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = weak ? "rgba(224, 82, 90, 0.6)" : "rgba(224, 162, 58, 0.45)";
        ctx.stroke();
        ctx.fillStyle = weak ? "rgba(243, 241, 236, 0.6)" : COLORS.paper;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(text, lx, ly + 1);
      });
      time += elapsed;
    };
    drawRef.current = () => draw(0);

    const observer = new ResizeObserver(resize);
    observer.observe(wrap);
    resize();

    if (reduce) {
      for (let i = 0; i < 120; i += 1) stepFlow(flowRef.current, 0.1);
      draw(0);
      sync();
      return () => observer.disconnect();
    }

    let frame = 0;
    let last = performance.now();
    let visible = true;
    let syncIn = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      stepFlow(flowRef.current, dt);
      draw(dt);
      syncIn -= dt;
      if (syncIn <= 0) {
        sync();
        syncIn = 0.25;
      }
      frame = requestAnimationFrame(loop);
    };
    const start = () => {
      if (frame || !visible || document.hidden) return;
      last = performance.now();
      frame = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(wrap);
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);
    start();
    return () => {
      stop();
      io.disconnect();
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [sync]);

  function toggle(on: boolean) {
    setMethod(flowRef.current, on);
    setMethodOn(on);
    track("flow_board_toggle", { location, on });
    drawRef.current();
    sync();
  }

  function rescue(jobId?: number) {
    const job = giveOwner(flowRef.current, jobId);
    if (job) track("flow_board_rescue", { location });
    drawRef.current();
    sync();
  }

  function onCanvasClick(event: React.MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const layoutWidth = rect.width < 560 ? TALL.width : rect.width >= 960 ? XL.width : WIDE.width;
    const k = layoutWidth / rect.width;
    const x = (event.clientX - rect.left) * k;
    const y = (event.clientY - rect.top) * k;
    const hit = hitsRef.current.find((h) => x >= h.x - 6 && x <= h.x + h.w + 6 && y >= h.y - 6 && y <= h.y + h.h + 6);
    if (hit) rescue(hit.id);
  }

  return (
    <div className={`px-flow ${compact ? "is-compact" : ""}`} data-method={methodOn ? "on" : "off"}>
      <div className="px-flow-hud">
        <span className="px-flow-tag">
          <i aria-hidden="true" /> Sample board · {clock}
        </span>
        <dl className="px-flow-counts">
          <div data-tone="good">
            <dt>Steps cut</dt>
            <dd>{counts.stepsCut}</dd>
          </div>
          <div data-tone="warn">
            <dt>Stalled</dt>
            <dd>{counts.stalled}</dd>
          </div>
          <div data-tone="good">
            <dt>Closed</dt>
            <dd>{counts.closed}</dd>
          </div>
          <div data-tone="warn">
            <dt>Went quiet</dt>
            <dd>{counts.quiet}</dd>
          </div>
        </dl>
      </div>
      <div className="px-flow-stage" ref={wrapRef}>
        <canvas
          ref={canvasRef}
          className="px-flow-canvas"
          onClick={onCanvasClick}
          role="img"
          aria-label={`Illustrative board of a firm's open work moving through Map, Cut, Chase and Check. The method is ${methodOn ? "on" : "off"}. ${counts.stepsCut} wasted steps cut, ${counts.moving} jobs moving, ${counts.stalled} stalled, ${counts.closed} closed, ${counts.quiet} went quiet.`}
        />
      </div>
      <div className="px-flow-foot">
        <div className="px-flow-switch" role="group" aria-label="Method">
          <button type="button" aria-pressed={!methodOn} onClick={() => toggle(false)}>
            No method
          </button>
          <button type="button" aria-pressed={methodOn} onClick={() => toggle(true)}>
            Map, Cut, Chase, Check
          </button>
        </div>
        <button
          type="button"
          className="px-flow-rescue"
          onClick={() => rescue()}
          disabled={counts.stalled === 0}
        >
          {counts.stalled ? "Fix a stalled job" : "Nothing stalled"}
        </button>
      </div>
      <ol className="px-flow-log" aria-label="What just happened">
        {events.slice(0, compact ? 3 : 4).map((event) => (
          <li key={event.id} data-tone={event.tone}>
            <time>{event.time}</time>
            <span>{event.text}</span>
          </li>
        ))}
      </ol>
      <p className="px-flow-note">Illustrative. Not client data. Tap a red job to fix it.</p>
    </div>
  );
}
