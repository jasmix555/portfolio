import { works, type Work } from "./works";
import type { Lang, Pair } from "@/components/archive/i18n";

/**
 * Short table forms of `works.ts`; totals are derived from these rows.
 * Hour ranges count at their midpoint, and `unmeasured` puts a `+` on the totals.
 */

/** Splits the "JP\n\nEN" strings in works.ts; null if a language is missing. */
const split = (s: string | undefined, where: string): Pair | null => {
  if (!s) return null;
  const [jp, ...rest] = s.split("\n\n").map((p) => p.trim());
  if (!rest.length) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(`records: "${where}" has no JP\\n\\nEN separator — skipped.`);
    }
    return null;
  }
  return { jp, en: rest.join("\n\n") };
};

export type RecordRow = {
  rec: string;
  slug: string;
  title: Pair;
  subtitle: Pair;
  stack: string;
  period: string;
  /** Start year. */
  year: number;
  hours: string;
  hoursValue: number;
  unmeasured?: boolean;
  role: Pair;
  award: Pair;
  awardLong?: Pair;
  concept?: boolean;
  /** Featured in 02 IDEAS. */
  idea?: boolean;
  takeaway?: Pair;
  blurb?: Pair;
  work: Work;
};

const byTitle = (title: string) => {
  const w = works.find((x) => x.title === title);
  if (!w) throw new Error(`REC ARCHIVE: no work titled "${title}"`);
  return w;
};

const NONE: Pair = { en: "—", jp: "—" };

/** File order: REC 01 is the newest. */
export const records: RecordRow[] = [
  {
    rec: "01",
    slug: "react-guide",
    title: { en: "React Guide", jp: "React 学習ガイド" },
    subtitle: {
      en: "A PRACTICAL REACT GUIDE · SOLO BUILD",
      jp: "実務向けReactガイド・単独制作",
    },
    stack: "REACT · NEXT.JS · TAILWIND",
    period: "2026 — LIVE",
    year: 2026,
    hours: "8—16",
    hoursValue: 12,
    unmeasured: true,
    role: { en: "SOLO — ENG + DESIGN", jp: "単独 — 実装 + デザイン" },
    award: NONE,
    work: byTitle("React Guide"),
  },
  {
    rec: "02",
    slug: "sakaemachi-gallery",
    title: { en: "Sakaemachi Grocery", jp: "栄町食品店" },
    subtitle: {
      en: "EC STOREFRONT, ASKED FOR · SOLO BUILD",
      jp: "依頼されたECストアフロント・単独制作",
    },
    stack: "REACT · TS · VITE · SCSS",
    period: "2026/07—08 — LIVE",
    year: 2026,
    hours: "4—6",
    hoursValue: 5,
    unmeasured: true,
    role: { en: "SOLO — ENG + DESIGN", jp: "単独 — 実装 + デザイン" },
    award: NONE,
    work: byTitle("Sakaemachi Grocery"),
  },
  {
    rec: "03",
    slug: "calendar-app",
    title: { en: "Calendar App", jp: "カレンダー共有" },
    subtitle: {
      en: "SHARED CALENDARS · SOLO BUILD",
      jp: "カレンダー共有・単独制作",
    },
    stack: "NEXT.JS · TAILWIND · FIREBASE",
    period: "2026",
    year: 2026,
    hours: "4",
    hoursValue: 4,
    role: { en: "SOLO — ENG + DESIGN", jp: "単独 — 実装 + デザイン" },
    award: NONE,
    work: byTitle("Calendar App"),
  },
  {
    rec: "04",
    slug: "pokedex",
    title: { en: "Pokédex", jp: "図鑑アプリ" },
    subtitle: {
      en: "POKEAPI FETCH + FILTER · SOLO BUILD",
      jp: "PokeAPI取得と絞り込み・単独制作",
    },
    stack: "REACT · JS · TAILWIND",
    period: "2025",
    year: 2025,
    hours: "8",
    hoursValue: 8,
    role: { en: "SOLO — ENG + DESIGN", jp: "単独 — 実装 + デザイン" },
    award: NONE,
    work: byTitle("Pokédex"),
  },
  {
    rec: "05",
    slug: "reminiscape",
    title: { en: "Reminiscape", jp: "記憶のタイムカプセル" },
    subtitle: {
      en: "GEOLOCATION TIME-CAPSULES · SOLO BUILD",
      jp: "位置情報のタイムカプセル・単独制作",
    },
    stack: "NEXT.JS · SCSS · FIREBASE · MAPBOX",
    period: "2024/11—2025/02",
    year: 2024,
    hours: "300—400",
    hoursValue: 350,
    role: { en: "SOLO — ENG + DESIGN", jp: "単独 — 実装 + デザイン" },
    award: { en: "CORPORATE PRIZE", jp: "企業賞" },
    awardLong: {
      en: "CORPORATE PRIZE — EXHIBITION + E-TEN",
      jp: "作品展示会＋E展 企業賞",
    },
    work: byTitle("Reminiscape"),
  },
  {
    rec: "06",
    slug: "bouon-room",
    title: { en: "Bouon Room.com", jp: "防音ルームドットコム" },
    subtitle: {
      en: "SOUNDPROOF APARTMENT SITE · PART-TIME BUILD",
      jp: "防音マンション紹介サイト・アルバイト制作",
    },
    stack: "NEXT.JS · TS · MICROCMS · GIT · PRETTIER",
    period: "2024/07—2025/01",
    year: 2024,
    hours: "30—35",
    hoursValue: 33,
    unmeasured: true,
    role: { en: "PART-TIME — WEB DEVELOPER", jp: "アルバイト — Web開発" },
    award: NONE,
    work: byTitle("Bouon Room.com"),
  },
  {
    rec: "07",
    slug: "tiny-taskers",
    title: { en: "Tiny Taskers", jp: "お手伝いアプリ" },
    subtitle: {
      en: "FAMILY CHORE APP · TEAM LEAD",
      jp: "家族向けお手伝いアプリ・チームリード",
    },
    stack: "NEXT.JS · TS · FIREBASE · FIGMA",
    period: "2024",
    year: 2024,
    hours: "83",
    hoursValue: 83,
    role: { en: "TEAM LEAD — ENG + DESIGN", jp: "チームリード — 実装 + デザイン" },
    award: NONE,
    work: byTitle("Tiny Taskers"),
  },
  {
    rec: "08",
    slug: "spacelang",
    title: { en: "SpaceLang", jp: "スラング学習アプリ" },
    subtitle: {
      en: "SLANG, NOT TEXTBOOKS · LEAD ENG",
      jp: "教科書にないスラング・リードエンジニア",
    },
    stack: "NEXT.JS · SCSS · FIREBASE",
    period: "2023/10—",
    year: 2023,
    hours: "103",
    hoursValue: 103,
    role: { en: "LEAD ENG + DESIGN · TEAM", jp: "リード実装 + デザイン・チーム" },
    award: { en: "DESIGN PRIZE / IMAKE PRIZE", jp: "デザイン賞 / IMAKE賞" },
    awardLong: {
      en: "DESIGN PRIZE / IMAKE PRIZE — HTML5 AWARD 2023",
      jp: "HTML5作品アワード2023 デザイン賞 / IMAKE賞",
    },
    idea: true,
    takeaway: { en: "FIRST TIME LEADING", jp: "初めてのリード" },
    blurb: {
      en: "A language-learning concept — and the first time I led a team of four, splitting the build and reviewing everyone’s code.",
      jp: "言語学習のコンセプト。そして初めて4人チームを率い、実装を分担して全員のコードをレビューした作品です。",
    },
    work: byTitle("SpaceLang"),
  },
  {
    rec: "09",
    slug: "attendance",
    title: { en: "Attendance", jp: "出退勤管理" },
    subtitle: {
      en: "TIME + USER STATE · SOLO BUILD",
      jp: "勤怠と状態管理・単独制作",
    },
    stack: "NEXT.JS · SCSS · FIREBASE",
    period: "2023/12",
    year: 2023,
    hours: "43",
    hoursValue: 43,
    role: { en: "SOLO — ENG + DESIGN", jp: "単独 — 実装 + デザイン" },
    award: NONE,
    work: byTitle("Attendance"),
  },
  {
    rec: "10",
    slug: "sakamachi",
    title: { en: "Sakamachi", jp: "酒街" },
    subtitle: {
      en: "LATE-NIGHT IZAKAYA FINDER · CONCEPT",
      jp: "深夜営業の居酒屋探し・コンセプト",
    },
    stack: "PUG · SCSS · JS · ILLUSTRATOR",
    period: "2023/04—06",
    year: 2023,
    hours: "31",
    hoursValue: 31,
    role: { en: "ENG + DESIGN · TEAM", jp: "実装 + デザイン・チーム" },
    award: { en: "CONCEPT PRIZE", jp: "コンセプト賞" },
    awardLong: {
      en: "CONCEPT PRIZE — EXHIBITION + E-TEN 2023",
      jp: "作品展示会＋E展2023 コンセプト賞",
    },
    concept: true,
    idea: true,
    takeaway: { en: "31 HOURS, START TO FINISH", jp: "着手から提出まで31時間" },
    blurb: {
      en: "A town-guide concept designed, built and submitted inside one weekend — proof I can go from blank file to judged work fast.",
      jp: "街歩きガイドのコンセプトを、設計から実装・提出まで一週末で完了。白紙から審査対象まで一気に持っていける証拠です。",
    },
    work: byTitle("Sakamachi (酒街)"),
  },
];

export const ideas = records.filter((r) => r.idea);

export const bySlug = (slug: string) => records.find((r) => r.slug === slug);

export const review = (r: RecordRow) => ({
  learnt: split(r.work.learnt, `${r.slug}.learnt`),
  regret: split(r.work.regret, `${r.slug}.regret`),
  growth: split(r.work.growth, `${r.slug}.growth`),
});

export const summary = (r: RecordRow) => split(r.work.summary, `${r.slug}.summary`);

export const awardCount = (r: RecordRow) => r.work.awards?.length ?? 0;

export const links = (r: RecordRow) => ({
  live: r.work.link[0],
  code: r.work.link[1],
});

export const ledger = {
  hours: records.reduce((n, r) => n + r.hoursValue, 0),
  hoursOpen: records.some((r) => r.unmeasured),
  records: records.length,
  awards: records.reduce((n, r) => n + awardCount(r), 0),
  years: "2022—26",
};

export const totalHours = `${ledger.hours}${ledger.hoursOpen ? "+" : ""}`;
