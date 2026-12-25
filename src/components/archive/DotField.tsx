import { useEffect, useRef } from "react";
import { useMotionEnabled } from "../MotionToggle";

const PITCH = 18;
const R = 2.2;

/* The dots sit behind grey text: check contrast before raising LATTICE_* or FLARE_A.
   FLARE_MOVE makes the ground busier. */
const LATTICE_MIN = 0.05;
const LATTICE_RANGE = 0.08;

const FLARE_REST = 0.004;
const FLARE_MOVE = 0.04;
const FLARE_A = 0.23;
const FLARE_RED = 0.93;

/** Alpha is quantised so the field draws as a few paths, not one fill per dot. */
const BUCKETS = 14;
const MAXA = FLARE_A;
const FRAME_MS = 33;

const hash = (x: number, y: number) => {
  const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

function buildCells(w: number, h: number) {
  const cols = Math.ceil(w / PITCH);
  const rows = Math.ceil(h / PITCH);
  const n = cols * rows;
  const cell = {
    n,
    x: new Float32Array(n),
    y: new Float32Array(n),
    k1: new Float32Array(n),
    k2: new Float32Array(n),
    // h: place in the flare cycle, drive: speed with scroll, dwell: how long it stays lit.
    h: new Float32Array(n),
    drive: new Float32Array(n),
    dwell: new Float32Array(n),
    red: new Uint8Array(n),
  };

  let i = 0;
  for (let row = 0; row < rows; row++) {
    const y = PITCH / 2 + row * PITCH;
    for (let col = 0; col < cols; col++, i++) {
      const x = PITCH / 2 + col * PITCH;
      cell.x[i] = x;
      cell.y[i] = y;
      cell.k1[i] = Math.hypot(x - 110, y - 70) * 0.055;
      cell.k2[i] = Math.hypot(x - w + 90, y - h + 60) * 0.048;
      const h2 = hash(x + 37.7, y - 91.3);
      const h3 = hash(x - 12.1, y + 58.9);
      cell.h[i] = hash(x, y);
      cell.drive[i] = 0.0007 + 0.0028 * h2;
      cell.dwell[i] = 0.35 + 1.9 * h3;
      cell.red[i] = h3 > FLARE_RED ? 1 : 0;
    }
  }
  return cell;
}

function Field({ assemble }: { assemble: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let cells = buildCells(1, 1);
    let w = 0;
    let h = 0;
    let last = 0;

    const size = () => {
      // clientWidth, not innerWidth: the canvas stops at the scrollbar.
      w = document.documentElement.clientWidth;
      h = document.documentElement.clientHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cells = buildCells(w, h);
      // Resizing clears the canvas, so repaint now instead of waiting for the loop.
      draw(last / 1000);
    };

    let scroll = window.scrollY;
    let lastY = scroll;
    let vel = 0;
    const onScroll = () => {
      const y = window.scrollY;
      vel = Math.min(60, vel + Math.abs(y - lastY));
      lastY = y;
      scroll = y;
    };

    const paths: number[][] = [];
    for (let b = 0; b < BUCKETS; b++) paths.push([]);
    const signal: number[] = [];

    const draw = (t: number) => {
      ctx.fillStyle = "#0B0B0B";
      ctx.fillRect(0, 0, w, h);
      for (let b = 0; b < BUCKETS; b++) paths[b].length = 0;
      signal.length = 0;

      const t1 = t * 0.9;
      const t2 = t * 0.6;
      const gate = FLARE_REST + FLARE_MOVE * Math.min(1, vel / 26);

      for (let i = 0; i < cells.n; i++) {
        const band = gate * cells.dwell[i];
        const phase = (cells.h[i] + scroll * cells.drive[i]) % 1;
        if (phase < band) {
          const k = 1 - phase / band;
          if (cells.red[i]) {
            signal.push(cells.x[i], cells.y[i], R + 0.4 * k, 0.06 + 0.18 * k);
          } else {
            const a = LATTICE_MIN + (FLARE_A - LATTICE_MIN) * k;
            const b = ((a / MAXA) * BUCKETS) | 0;
            paths[b < BUCKETS - 1 ? b : BUCKETS - 1].push(
              cells.x[i],
              cells.y[i],
              R + 0.3 * k
            );
          }
          continue;
        }
        const v = Math.sin(cells.k1[i] - t1) * Math.sin(cells.k2[i] + t2);
        const a = LATTICE_MIN + LATTICE_RANGE * (v < 0 ? -v : v);
        const b = ((a / MAXA) * BUCKETS) | 0;
        paths[b < BUCKETS - 1 ? b : BUCKETS - 1].push(cells.x[i], cells.y[i], R);
      }

      for (let b = 0; b < BUCKETS; b++) {
        const list = paths[b];
        if (!list.length) continue;
        ctx.fillStyle = `rgba(242,240,235,${(((b + 0.5) / BUCKETS) * MAXA).toFixed(3)})`;
        ctx.beginPath();
        for (let i = 0; i < list.length; i += 3) {
          ctx.moveTo(list[i] + list[i + 2], list[i + 1]);
          ctx.arc(list[i], list[i + 1], list[i + 2], 0, 6.283);
        }
        ctx.fill();
      }
      for (let i = 0; i < signal.length; i += 4) {
        ctx.fillStyle = `rgba(229,57,10,${signal[i + 3].toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(signal[i], signal[i + 1], signal[i + 2], 0, 6.283);
        ctx.fill();
      }
    };

    let raf = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < FRAME_MS) return;
      last = now;
      vel *= 0.88;
      draw(now / 1000);
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else if (!raf) {
        raf = requestAnimationFrame(loop);
      }
    };

    size();
    draw(0);
    raf = requestAnimationFrame(loop);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", size);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", size);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={`pointer-events-none fixed inset-0 z-[-1] block h-full w-full ${
        assemble ? "load-ground" : ""
      }`}
    />
  );
}

export default function DotField({ assemble = false }: { assemble?: boolean }) {
  const { enabled } = useMotionEnabled();
  return enabled ? <Field assemble={assemble} /> : null;
}
