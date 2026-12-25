import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Head from "next/head";
import { bySlug, ideas, records } from "@/data/records";
import { byPhase, phases } from "@/data/profile";
import { useMotionEnabled } from "../MotionToggle";
import { useLang } from "./LanguageProvider";
import { t, ui } from "./i18n";
import { hrefFor, type ModalTarget } from "./useArchiveRoute";
import RecordBody from "./RecordBody";
import YearBody from "./YearBody";

const FOCUSABLE =
  'a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])';

/** Matches the `.wipe-close` / `.scrim-close` keyframes in globals.css. */
const EXIT_MS = 420;

export default function Modal({
  target,
  onClose,
  onStep,
  onOpen,
}: {
  target: NonNullable<ModalTarget>;
  onClose: () => void;
  onStep: (next: NonNullable<ModalTarget>) => void;
  onOpen: (next: NonNullable<ModalTarget>) => void;
}) {
  const { enabled } = useMotionEnabled();
  const { lang } = useLang();
  const panel = useRef<HTMLDivElement>(null);

  const [closing, setClosing] = useState(false);
  // A ref too: re-running the key handler effect mid-exit would pull focus out of the panel.
  const closingRef = useRef(false);
  const requestClose = useCallback(() => {
    closingRef.current = true;
    setClosing(true);
  }, []);

  // Going back from a record to its year reuses this instance, so reset `closing`.
  useEffect(() => {
    closingRef.current = false;
    setClosing(false);
  }, [target.kind, target.id]);

  useEffect(() => {
    if (!closing) return;
    if (!enabled) {
      onClose();
      return;
    }
    const id = setTimeout(onClose, EXIT_MS);
    return () => clearTimeout(id);
  }, [closing, enabled, onClose]);

  // Memoised: a new array each render re-runs the focus effect, which bounces focus out of the panel.
  const ids = useMemo(
    () =>
      target.kind === "record"
        ? records.map((r) => r.slug)
        : target.kind === "concept"
          ? ideas.map((r) => r.slug)
          : phases.map((p) => p.id),
    [target.kind]
  );
  const index = ids.indexOf(target.id);

  const step = useCallback(
    (delta: number) => {
      if (index < 0 || ids.length < 2) return;
      const next = (index + delta + ids.length) % ids.length;
      onStep({ kind: target.kind, id: ids[next] });
    },
    [ids, index, onStep, target.kind]
  );

  // Save the scroll position before locking: the locked page reads 0 and closing would jump to the top.
  useEffect(() => {
    const y = window.scrollY;
    const root = document.documentElement;
    root.classList.add("modal-open");
    return () => {
      root.classList.remove("modal-open");
      window.scrollTo(0, y);
    };
  }, []);

  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    const opener = document.activeElement as HTMLElement | null;
    el.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (closingRef.current) return;
      if (e.key === "Escape") {
        e.preventDefault();
        requestClose();
        return;
      }
      if (e.key === "ArrowLeft") return step(-1);
      if (e.key === "ArrowRight") return step(1);
      if (e.key !== "Tab") return;

      const items = Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (!items.length) {
        e.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      opener?.focus?.({ preventScroll: true });
    };
  }, [requestClose, step]);

  const record =
    target.kind === "year" ? undefined : bySlug(target.id);
  const year = target.kind === "year" ? byPhase(target.id) : undefined;

  if (target.kind === "year" ? !year : !record) return null;

  const kindLabel = t(
    target.kind === "record"
      ? ui.modal.kindRecord
      : target.kind === "concept"
        ? ui.modal.kindConcept
        : ui.modal.kindYear,
    lang
  );
  const stepLabel = t(
    target.kind === "record"
      ? ui.modal.stepRecord
      : target.kind === "concept"
        ? ui.modal.stepConcept
        : ui.modal.stepYear,
    lang
  );
  const heading = record
    ? t(record.title, lang)
    : year!.label.split("\n").join("–");
  const counter = `${String(index + 1).padStart(2, "0")} / ${String(
    ids.length
  ).padStart(2, "0")}`;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) requestClose();
      }}
      className={`fixed inset-0 z-[100] flex items-start justify-center overflow-hidden p-3 pt-6 lg:p-10 ${
        closing ? "pointer-events-none" : ""
      }`}
      role="presentation"
    >
      <Head>
        <title>{`Jason Ng — ${heading}`}</title>
      </Head>

      <div
        aria-hidden
        className={`pointer-events-none absolute inset-0 bg-[rgba(11,11,11,0.82)] bg-[radial-gradient(rgba(11,11,11,0.6)_1px,transparent_1.4px)] bg-[length:6px_6px] ${
          enabled ? (closing ? "scrim-close" : "scrim-in") : ""
        }`}
      />

      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={`${kindLabel} ${counter} — ${heading}`}
        tabIndex={-1}
        data-lenis-prevent
        className={`relative flex max-h-[calc(100dvh-40px)] w-full max-w-[1288px] flex-col border border-bone bg-ground px-4 pb-8 pt-5 outline-none lg:max-h-[calc(100vh-80px)] lg:px-16 lg:pb-14 lg:pt-9 ${
          enabled ? (closing ? "wipe-close" : "wipe-down") : ""
        }`}
      >
        <div className="mb-6 flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-rule pb-3.5 font-mono text-label text-g6 lg:mb-7">
          <span className="flex flex-wrap items-center gap-3 lg:gap-5">
            <span className="text-bone">
              {kindLabel} {counter}
            </span>
            <span className="hidden lg:inline">{hrefFor(target)}</span>
          </span>
          <span className="flex items-center gap-2.5">
            <span className="hidden border border-g5 px-2 py-1 tracking-btn text-g7 lg:inline">
              ESC
            </span>
            <button
              type="button"
              onClick={requestClose}
              className="bg-bone px-2.5 py-1 font-semibold tracking-btn text-ground transition-colors duration-flick ease-snap hover:bg-signal"
            >
              {t(ui.modal.close, lang)}
            </button>
          </span>
        </div>

        {/* Keyed by record: stepping starts at the top, with REGRET sealed. */}
        <div
          key={target.id}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
        >
          {record ? (
            <RecordBody record={record} stepLabel={stepLabel} />
          ) : (
            <YearBody year={year!} stepLabel={stepLabel} onOpen={onOpen} />
          )}
        </div>
      </div>
    </div>
  );
}
