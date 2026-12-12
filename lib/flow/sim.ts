/**
 * The Flow Board simulation. Pure logic, no DOM, so it can be tested.
 * Jobs travel a road through four stations: Spot, Own, Chase, Check.
 * With the method off, jobs stall and go quiet. With it on, each station does its job.
 * Everything here is illustrative. It is not client data.
 */

export type JobState = "moving" | "stalled" | "quiet" | "done";
export type StationId = "spot" | "own" | "chase" | "check";

export interface Job {
  id: number;
  label: string;
  kind: string;
  /** 0..1 along the road. */
  t: number;
  speed: number;
  state: JobState;
  owner: string | null;
  chased: boolean;
  checked: boolean;
  stalledFor: number;
  /** Station index the job has already passed (-1 before Spot). */
  passed: number;
  /** Seconds since the last visual event, for pulses and rings. */
  flash: number;
  fade: number;
}

export interface FlowEvent {
  id: number;
  time: string;
  text: string;
  tone: "good" | "warn" | "info";
}

export interface FlowState {
  jobs: Job[];
  events: FlowEvent[];
  methodOn: boolean;
  clockMinutes: number;
  spawnIn: number;
  nextId: number;
  nextEventId: number;
  closed: number;
  quiet: number;
  seed: number;
}

/** Where each station sits along the road. */
export const STATION_T: Record<StationId, number> = { spot: 0.18, own: 0.4, chase: 0.62, check: 0.84 };
export const STATION_ORDER: StationId[] = ["spot", "own", "chase", "check"];
export const STATION_NAMES: Record<StationId, string> = { spot: "Spot", own: "Own", chase: "Chase", check: "Check" };

const KINDS = [
  { kind: "Estimate", prefix: "EST" },
  { kind: "Lead", prefix: "LEAD" },
  { kind: "Callback", prefix: "CALL" },
  { kind: "Handoff", prefix: "JOB" },
  { kind: "Invoice", prefix: "INV" },
];
const OWNERS = ["OL", "PM", "EB", "SR", "DK"];
const OWNER_ROLES: Record<string, string> = {
  OL: "the office lead",
  PM: "the project manager",
  EB: "the estimator",
  SR: "the service rep",
  DK: "dispatch",
};

const MAX_EVENTS = 6;
const MAX_JOBS = 14;
const QUIET_AFTER_S = 9;
const MINUTES_PER_SECOND = 2;
const START_MINUTES = 8 * 60;

/** Small deterministic PRNG so renders and tests are repeatable. */
function rand(state: FlowState): number {
  state.seed = (state.seed * 1664525 + 1013904223) % 4294967296;
  return state.seed / 4294967296;
}

export function createFlow(methodOn = true, seed = 7): FlowState {
  const state: FlowState = {
    jobs: [],
    events: [],
    methodOn,
    clockMinutes: START_MINUTES,
    spawnIn: 0,
    nextId: 1840,
    nextEventId: 1,
    closed: 0,
    quiet: 0,
    seed,
  };
  // Start mid-day so the board is never empty.
  for (let i = 0; i < 5; i += 1) {
    const job = spawn(state);
    job.t = 0.05 + i * 0.17;
    job.passed = STATION_ORDER.filter((id) => STATION_T[id] < job.t).length - 1;
    if (methodOn && job.passed >= 1) job.owner = OWNERS[i % OWNERS.length];
    if (methodOn && job.passed >= 2) job.chased = true;
    if (methodOn && job.passed >= 3) job.checked = true;
  }
  log(state, methodOn ? "The method is on. Every step has a name." : "No method. Work waits on memory.", "info");
  return state;
}

function clock(state: FlowState): string {
  const minutes = Math.floor(state.clockMinutes) % (24 * 60);
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function log(state: FlowState, text: string, tone: FlowEvent["tone"]): void {
  state.events.unshift({ id: state.nextEventId++, time: clock(state), text, tone });
  state.events.length = Math.min(state.events.length, MAX_EVENTS);
}

function spawn(state: FlowState): Job {
  const pick = KINDS[Math.floor(rand(state) * KINDS.length)];
  const id = state.nextId++;
  const job: Job = {
    id,
    label: `${pick.prefix}-${id}`,
    kind: pick.kind,
    t: 0,
    speed: 0.045 + rand(state) * 0.02,
    state: "moving",
    owner: null,
    chased: false,
    checked: false,
    stalledFor: 0,
    passed: -1,
    flash: 9,
    fade: 1,
  };
  state.jobs.push(job);
  return job;
}

function arrive(state: FlowState, job: Job, station: StationId): void {
  job.passed = STATION_ORDER.indexOf(station);
  job.flash = 0;
  const r = rand(state);
  if (state.methodOn) {
    if (station === "spot" && r < 0.25) log(state, `${job.label} spotted. It waits at the next step.`, "info");
    if (station === "own") {
      job.owner = OWNERS[Math.floor(rand(state) * OWNERS.length)];
      log(state, `${job.label} got an owner: ${OWNER_ROLES[job.owner]}.`, "good");
    }
    if (station === "chase") {
      job.chased = true;
      if (r < 0.5) log(state, `Reminder sent on ${job.label}. Nobody had to remember.`, "good");
    }
    if (station === "check") {
      job.checked = true;
      if (r < 0.45) log(state, `${job.label} checked. A person signed off.`, "good");
    }
    return;
  }
  // Method off: work stalls where nobody owns the next step.
  if ((station === "own" && r < 0.62) || (station === "chase" && r < 0.45)) {
    job.state = "stalled";
    job.stalledFor = 0;
    log(state, `${job.label} stalled at ${STATION_NAMES[station]}. No one has the next step.`, "warn");
  }
}

/** Advances the simulation by dt seconds. */
export function stepFlow(state: FlowState, dt: number): void {
  const step = Math.min(dt, 0.1);
  state.clockMinutes += step * MINUTES_PER_SECOND;
  state.spawnIn -= step;
  if (state.spawnIn <= 0 && state.jobs.filter((j) => j.state !== "done" && j.state !== "quiet").length < MAX_JOBS) {
    spawn(state);
    state.spawnIn = 1.6 + rand(state) * 1.2;
  }

  for (const job of state.jobs) {
    job.flash += step;
    if (job.state === "moving") {
      job.t += job.speed * step;
      const next = STATION_ORDER[job.passed + 1];
      if (next && job.t >= STATION_T[next]) arrive(state, job, next);
      if (job.t >= 1) {
        job.state = "done";
        state.closed += 1;
        if (state.closed % 3 === 1) log(state, `${job.label} closed.`, "good");
      }
    } else if (job.state === "stalled") {
      job.stalledFor += step;
      if (job.stalledFor > QUIET_AFTER_S) {
        job.state = "quiet";
        state.quiet += 1;
        log(state, `${job.label} went quiet. The customer called someone else.`, "warn");
      }
    } else {
      job.fade -= step * 0.9;
    }
  }
  state.jobs = state.jobs.filter((job) => job.fade > 0);
}

/** Gives a stalled job an owner so it moves again. Returns the job, if any. */
export function giveOwner(state: FlowState, jobId?: number): Job | null {
  const stalled = state.jobs.filter((job) => job.state === "stalled");
  const job =
    jobId === undefined
      ? stalled.sort((a, b) => b.stalledFor - a.stalledFor)[0]
      : stalled.find((candidate) => candidate.id === jobId);
  if (!job) return null;
  job.state = "moving";
  job.owner = OWNERS[job.id % OWNERS.length];
  job.flash = 0;
  job.stalledFor = 0;
  log(state, `You gave ${job.label} an owner. It's moving.`, "good");
  return job;
}

/** Switches the method on or off. Turning it on rescues every stall. */
export function setMethod(state: FlowState, on: boolean): void {
  if (state.methodOn === on) return;
  state.methodOn = on;
  if (on) {
    let rescued = 0;
    for (const job of state.jobs) {
      if (job.state === "stalled") {
        job.state = "moving";
        job.owner = OWNERS[job.id % OWNERS.length];
        job.flash = 0;
        rescued += 1;
      }
    }
    const text =
      rescued === 0
        ? "Method on. Every step has a name."
        : rescued === 1
          ? "Method on. The stalled job got an owner."
          : `Method on. ${rescued} stalled jobs got owners.`;
    log(state, text, "good");
  } else {
    log(state, "Method off. Work waits on memory.", "warn");
  }
}

export interface FlowCounts {
  moving: number;
  stalled: number;
  closed: number;
  quiet: number;
}

export function countFlow(state: FlowState): FlowCounts {
  return {
    moving: state.jobs.filter((job) => job.state === "moving").length,
    stalled: state.jobs.filter((job) => job.state === "stalled").length,
    closed: state.closed,
    quiet: state.quiet,
  };
}
