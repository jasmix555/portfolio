import type { CSSProperties } from "react";
import { ledger } from "@/data/records";
import { useMotionEnabled } from "../MotionToggle";
import { useLang } from "./LanguageProvider";
import { bodyFace, headline, t, ui } from "./i18n";
import GlyphResolve from "./GlyphResolve";
import { stagger } from "./motion";

const CELLS = [
  {
    label: ui.ledger.hours,
    short: ui.ledger.hoursShort,
    value: ledger.hours,
    suffix: ledger.hoursOpen ? "+" : "",
  },
  {
    label: ui.ledger.records,
    short: ui.ledger.recordsShort,
    value: ledger.records,
    pad: 2,
  },
  {
    label: ui.ledger.awards,
    short: ui.ledger.awardsShort,
    value: ledger.awards,
    pad: 2,
    signal: true,
  },
  {
    label: ui.ledger.years,
    short: ui.ledger.yearsShort,
    value: ledger.years,
  },
];

/** Matches the `.load-2` delay in globals.css. */
const HEADLINE_AT = 360;

function Figure({
  value,
  pad,
  signal,
  suffix = "",
}: {
  value: number | string;
  pad?: number;
  signal?: boolean;
  suffix?: string;
}) {
  const text =
    typeof value === "number"
      ? String(value).padStart(pad ?? 0, "0") + suffix
      : value;

  return (
    <div
      className={`mt-0 whitespace-nowrap font-mono text-title font-bold leading-none tabular-nums lg:mt-2 lg:text-sub ${
        signal ? "text-signal" : "text-bone"
      }`}
    >
      {text}
    </div>
  );
}

export default function Hero({ assemble = false }: { assemble?: boolean }) {
  const { lang } = useLang();
  const { enabled } = useMotionEnabled();

  const lines = t(ui.hero.wordmark, lang).split("\n");
  const wordLength = lines.reduce((n, l) => n + l.length, 0);
  const offsets: number[] = [];
  lines.reduce((n, l) => (offsets.push(n), n + l.length), 0);

  const metaFace = lang === "jp" ? "font-jp" : "font-mono";
  const pl = (n: 2 | 3 | 4) => (assemble ? ` load-${n}` : "");

  return (
    <section
      id="index"
      className="flex min-h-svh flex-col px-5 pb-6 pt-20 lg:min-h-[900px] lg:px-24 lg:pb-9 lg:pt-[120px]"
    >
      <div className="relative flex flex-col flex-1 w-full mx-auto max-w-content">


        <div
          className={`flex flex-col text-label leading-[1.9] text-g6 lg:flex-row lg:gap-10 lg:leading-[1.6] ${metaFace}${pl(2)}`}
        >
          <span>{t(ui.hero.role, lang)}</span>
          <span>{t(ui.hero.place, lang)}</span>
        </div>

        <div
          className={`mt-7 lg:mt-[52px] lg:grid lg:grid-cols-[1fr_340px] lg:items-start lg:gap-16${pl(2)}`}
        >
          <h1
            className={`lg:-ml-3.5 ${headline(
              "en",
              // The clamp keeps JASON inside its column below ~1350px.
              "text-[88px] leading-[0.84] tracking-[-0.05em] lg:text-[clamp(120px,calc((100vw-640px)/3.8),196px)] lg:tracking-[-0.055em]",
              ""
            )}`}
          >
            {lines.map((line, i) => (
              <span
                key={line}
                className={`block ${enabled && !assemble ? "wipe-down" : ""}`}
                style={{ "--delay": `${i * stagger.row}ms` } as CSSProperties}
              >
                <GlyphResolve
                  text={line}
                  startAt={offsets[i]}
                  total={wordLength}
                  delayMs={assemble ? HEADLINE_AT : 0}
                />
              </span>
            ))}
          </h1>

          <div className="mt-6 flex flex-col gap-3 lg:mt-[26px] lg:border-t lg:border-g5 lg:pt-3.5">
            <span className={`hidden text-label text-g6 lg:block ${metaFace}`}>
              {t(ui.hero.fileLabel, lang)}
            </span>
            <p className={`max-w-prose text-g7 ${bodyFace(lang)}`}>
              {t(ui.hero.file, lang)}
            </p>
          </div>
        </div>

        <div
          className={`mt-8 grid grid-cols-2 border border-rule lg:mt-auto lg:grid-cols-4${pl(3)}`}
        >
          {CELLS.map((c) => (
            <div
              key={c.label.en}
              // Borders, not a 1px grid gap: the gap landed on half pixels and a divider vanished.
              className="border-rule bg-ground px-5 py-3.5 text-center [&:nth-child(2n)]:border-l [&:nth-child(n+3)]:border-t lg:border-l lg:border-t-0 lg:first:border-l-0"
            >
              <div
                className={`text-label ${metaFace} ${
                  c.signal ? "text-signal" : "text-g6"
                }`}
              >
                <span className="lg:hidden">{t(c.short, lang)}</span>
                <span className="hidden lg:inline">{t(c.label, lang)}</span>
              </div>
              <Figure
                value={c.value}
                pad={c.pad}
                suffix={c.suffix}
                signal={c.signal}
              />
            </div>
          ))}
        </div>

        <div
          className={`mt-auto lg:mt-12 lg:flex lg:items-end lg:justify-between lg:gap-10${pl(4)}`}
        >
          <div className="lg:flex lg:items-end lg:gap-10 min-[1440px]:gap-16">
            <p
              lang={lang === "jp" ? "ja" : "en"}
              className={`text-[21px] leading-[1.5] text-g7 lg:text-[28px] lg:leading-[1.3] min-[1440px]:text-jp-accent ${
                lang === "jp"
                  ? "font-mincho"
                  : "font-semibold tracking-[-0.02em]"
              }`}
            >
              {t(ui.hero.spine, lang)}
            </p>
            <p
              className={`hidden text-label leading-[1.9] text-g6 lg:block ${metaFace}`}
            >
              {t(ui.hero.scroll, lang)}
            </p>
          </div>

          <div className="mt-4 flex gap-2 lg:mt-0 lg:gap-2.5">
            <a
              href="mailto:Jasmix555@gmail.com"
              className={`flex-1 border border-signal bg-signal px-4 py-4 text-center text-label font-semibold tracking-btn text-ground transition-colors duration-flick ease-snap hover:border-bone hover:bg-bone lg:flex-none lg:py-3 ${metaFace}`}
            >
              {t(ui.buttons.mail, lang)}
            </a>
            <a
              href="/Jason_work-exp.pdf"
              className={`flex-1 border border-g5 px-4 py-4 text-center text-label tracking-btn text-bone transition-colors duration-flick ease-snap hover:border-bone hover:bg-bone hover:text-ground lg:flex-none lg:py-3 ${metaFace}`}
            >
              {t(ui.buttons.cv, lang)}
            </a>
          </div>

          <p
            className={`mt-3.5 text-label tracking-btn text-g6 lg:hidden ${metaFace}`}
          >
            {t(ui.hero.scroll, lang)}
          </p>
        </div>
      </div>
    </section>
  );
}
