import { useEffect, useLayoutEffect, useState } from "react";
import { useMotionEnabled } from "../MotionToggle";

const GLYPHS = "▚▞▓▒░#%&$@*+=-<>/|01";

const STEPS = 8;
const STEP_MS = 80;

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export default function GlyphResolve({
  text,
  startAt = 0,
  total = text.length,
  steps = STEPS,
  stepMs = STEP_MS,
  delayMs = 0,
  maxBlocks,
  className = "",
}: {
  text: string;
  startAt?: number;
  total?: number;
  steps?: number;
  stepMs?: number;
  delayMs?: number;
  maxBlocks?: number;
  className?: string;
}) {
  const { enabled } = useMotionEnabled();
  const [step, setStep] = useState(steps);
  const [seed, setSeed] = useState(0);

  useIsoLayoutEffect(() => {
    if (!enabled) {
      setStep(steps);
      return;
    }
    setStep(0);

    let n = 0;
    let id = 0;
    const begin = window.setTimeout(() => {
      id = window.setInterval(() => {
        n += 1;
        setStep(n);
        setSeed((s) => s + 1);
        if (n >= steps) window.clearInterval(id);
      }, stepMs);
    }, delayMs);
    return () => {
      window.clearTimeout(begin);
      window.clearInterval(id);
    };
  }, [enabled, text, steps, stepMs, delayMs]);

  if (step >= steps) return <span className={className}>{text}</span>;

  const locked = Math.ceil((step / steps) * total) - startAt;
  const ceiling = maxBlocks === undefined ? Infinity : locked + maxBlocks;

  return (
    <span className={className}>
      <span aria-hidden>
        {[...text].map((char, i) => {
          if (char === " " || i < locked || i >= ceiling)
            return <span key={i}>{char}</span>;
          const glyph =
            GLYPHS[(i * 7 + seed * 13 + startAt * 3) % GLYPHS.length];
          return (
            <span key={i} className="relative inline-block">
              <span className="invisible">{char}</span>
              <span className="absolute inset-0 font-mono">{glyph}</span>
            </span>
          );
        })}
      </span>
      <span className="sr-only">{text}</span>
    </span>
  );
}
