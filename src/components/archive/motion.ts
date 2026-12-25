import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useMotionEnabled } from "../MotionToggle";
import { ui } from "./i18n";

export const ease = {
  snap: [0.2, 0, 0, 1] as [number, number, number, number],
  drive: [0.65, 0, 0.35, 1] as [number, number, number, number],
};

/** Seconds, for Framer Motion. */
export const dur = { flick: 0.08, quick: 0.18, move: 0.42 };

/** Milliseconds, for the CSS wipes' `--delay`. */
export const stagger = { row: 40, bar: 24, cap: 7 };


export const SECTIONS = [
  { id: "index", label: ui.nav.index },
  { id: "records", label: ui.nav.records },
  { id: "ideas", label: ui.nav.ideas },
  { id: "profile", label: ui.nav.profile },
  { id: "contact", label: ui.nav.contact },
];

/** Not an intersection ratio: a section taller than two screens would never reach it. */
export function useActiveSection() {
  const [active, setActive] = useState(SECTIONS[0].id);

  useEffect(() => {
    const present = SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => !!el
    );
    if (!present.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-50% 0px -49% 0px" }
    );
    present.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return active;
}

/* A scroll listener, not IntersectionObserver alone: some embeds never report, leaving content clipped. */

const TRIGGER_MARGIN = 140;
const FALLBACK_MS = 1500;
const POLL_MS = 250;

type Entry = {
  el: HTMLElement;
  fire: (play: boolean) => void;
};

const pending = new Set<Entry>();
let sampled = false;
let firstPass = true;
let raf = 0;
let listening = false;
let fallback: ReturnType<typeof setTimeout> | undefined;
let poll: ReturnType<typeof setInterval> | undefined;

function sweep() {
  raf = 0;
  sampled = true;
  const doc = document.documentElement;
  // No margin at the end of the page, or the last screenful never reveals.
  const atEnd = window.scrollY + window.innerHeight >= doc.scrollHeight - 2;
  const limit = window.innerHeight - (atEnd ? 0 : TRIGGER_MARGIN);
  // No "entering from below" check: an element missed while on screen must still reveal later.
  for (const entry of Array.from(pending)) {
    if (entry.el.getBoundingClientRect().top < limit) {
      pending.delete(entry);
      entry.fire(!firstPass);
    }
  }
  firstPass = false;
  if (!pending.size) stop();
}

const onScroll = () => {
  if (!raf) raf = requestAnimationFrame(sweep);
};

function start() {
  if (listening) return;
  listening = true;
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  // Backstop: Lenis doesn't reliably send a final scroll event, and a missed sample hides content for good.
  poll = setInterval(sweep, POLL_MS);
  fallback = setTimeout(() => {
    // Only if the driver never ran, not merely if nothing has revealed yet.
    if (sampled) return;
    for (const entry of Array.from(pending)) {
      pending.delete(entry);
      entry.fire(false);
    }
  }, FALLBACK_MS);
}

function stop() {
  if (!listening) return;
  listening = false;
  window.removeEventListener("scroll", onScroll);
  window.removeEventListener("resize", onScroll);
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
  clearInterval(poll);
  clearTimeout(fallback);
}

function register(entry: Entry) {
  pending.add(entry);
  start();
  if (!raf) raf = requestAnimationFrame(sweep);
  return () => {
    pending.delete(entry);
    if (!pending.size) stop();
  };
}

export type RevealToken =
  | "display"
  | "rule"
  | "head"
  | "strip"
  | "row"
  | "bar"
  | "text";

const HOLD: Record<RevealToken, string> = {
  display: "reveal-down",
  rule: "reveal-scale",
  head: "reveal-down",
  strip: "reveal-down",
  row: "reveal-right",
  bar: "reveal-scale",
  text: "reveal-down",
};

export function useReveal<T extends HTMLElement>() {
  const { enabled } = useMotionEnabled();
  const ref = useRef<T>(null);
  const [state, setState] = useState<"hold" | "play" | "skip">("hold");

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    return register({
      el,
      fire: (play) => setState(play ? "play" : "skip"),
    });
  }, [enabled]);

  return {
    ref,
    shown: state !== "hold",
    rv: (token: RevealToken) => {
      if (!enabled || state === "skip") return "";
      return state === "play" ? `rv-${token}` : HOLD[token];
    },
    delay: (i: number, step = stagger.row, cap = stagger.cap) =>
      ({ "--delay": `${Math.min(i, cap) * step}ms` }) as CSSProperties,
  };
}
