import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useMotionEnabled } from "../MotionToggle";
import { useLang } from "./LanguageProvider";
import { t, ui } from "./i18n";

const HOLD_MS = 350;

const BARS = [100, 96, 88, 99, 74, 92, 60, 84, 46];

/** REGRET's text stays in the DOM for screen readers. Keep one opaque plate: gapped bars leak glyphs. */
export default function Redaction({
  children,
  keyEl,
  labelId,
}: {
  children: ReactNode;
  keyEl: ReactNode;
  labelId: string;
}) {
  const { enabled } = useMotionEnabled();
  const { lang } = useLang();
  const [state, setState] = useState<"sealed" | "holding" | "open">("sealed");
  const timer = useRef<number>();

  const clear = useCallback(() => {
    window.clearTimeout(timer.current);
    timer.current = undefined;
  }, []);

  useEffect(() => clear, [clear]);

  const release = useCallback(() => {
    clear();
    setState((s) => (s === "holding" ? "sealed" : s));
  }, [clear]);

  const press = useCallback(() => {
    if (!enabled) {
      setState("open");
      return;
    }
    setState((s) => {
      if (s !== "sealed") return s;
      clear();
      timer.current = window.setTimeout(() => setState("open"), HOLD_MS);
      return "holding";
    });
  }, [clear, enabled]);

  const label = t(
    !enabled
      ? state === "open"
        ? ui.redact.open
        : ui.redact.still
      : state === "open"
        ? ui.redact.open
        : state === "holding"
          ? ui.redact.holding
          : ui.redact.sealed,
    lang
  );

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        {keyEl}
        <span
          id={labelId}
          className="font-mono text-[12px] tracking-meta text-g6"
          aria-live="polite"
        >
          {label}
        </span>
      </div>

      <div className="relative mt-4 select-none">
        {children}

        {enabled ? (
          <div
            aria-hidden
            style={{
              clipPath: state === "open" ? "inset(0 0 0 100%)" : "inset(0)",
            }}
            className="absolute -inset-2 bg-signal transition-[clip-path] duration-quick ease-snap"
          >
            <span className="absolute inset-0 bg-[radial-gradient(rgba(11,11,11,0.45)_1px,transparent_1.4px)] bg-[length:6px_6px]" />
            <span className="absolute inset-0 flex flex-col gap-1 overflow-hidden p-2">
              {BARS.map((w, i) => (
                <span
                  key={i}
                  style={{ width: `${w}%` }}
                  className={`h-[22px] shrink-0 bg-[rgba(11,11,11,0.13)] ${
                    i % 2 === 0
                      ? "bg-[radial-gradient(rgba(11,11,11,0.4)_1px,transparent_1.4px)] bg-[length:6px_6px]"
                      : ""
                  }`}
                />
              ))}
            </span>
            <span className="pointer-events-none absolute -bottom-[3px] -right-[3px] left-[3px] top-[3px] bg-signal opacity-[0.55] mix-blend-screen" />
          </div>
        ) : (
          state !== "open" && (
            <div
              aria-hidden
              className="absolute -inset-2 flex items-center justify-center border border-signal bg-ground"
            >
              <span className="px-2 text-center font-mono text-[12px] tracking-meta text-signal">
                {t(ui.redact.still, lang)}
              </span>
            </div>
          )
        )}

        <button
          type="button"
          aria-labelledby={labelId}
          aria-disabled={state === "open"}
          onPointerDown={press}
          onPointerUp={release}
          onPointerCancel={release}
          onPointerLeave={release}
          onBlur={release}
          onKeyDown={(e) => {
            if (e.code !== "Space" || e.repeat) return;
            e.preventDefault(); // also stops the browser's keyup-click
            press();
          }}
          onKeyUp={(e) => {
            if (e.code === "Space") release();
          }}
          className={`absolute -inset-2 z-[2] ${state === "open" ? "pointer-events-none" : "cursor-pointer"}`}
        />

        {state === "holding" && (
          <span
            aria-hidden
            className="absolute -bottom-2 left-0 right-0 z-[3] h-[3px] bg-g3"
          >
            <span
              className="hold-fill block h-full origin-left bg-bone"
              style={{ animationDuration: `${HOLD_MS}ms` }}
            />
          </span>
        )}
      </div>
    </>
  );
}
