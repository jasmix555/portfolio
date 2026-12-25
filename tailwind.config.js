/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx}",
    "./src/components/**/*.{js,ts,jsx,tsx}",
    // src/data too: profile.ts holds class names.
    "./src/data/**/*.{js,ts}",
  ],
  future: {
    hoverOnlyWhenSupported: true,
  },
  theme: {
    // Overridden, not extended, so `rounded-*` does nothing.
    borderRadius: { none: "0", DEFAULT: "0", full: "0" },
    boxShadow: { none: "none", DEFAULT: "none" },
    extend: {
      // 1280px, not Tailwind's 1024: the two-column layouts don't fit below it.
      screens: { lg: "1280px" },
      colors: {
        ground: "#0B0B0B",
        g1: "#141414",
        g2: "#1E1E1E",
        g3: "#2E2E2E",
        g4: "#4A4A4A",
        g5: "#6E6E6E", // borders only, never text (fails 4.5:1)
        g6: "#9A9A9A",
        g7: "#C7C4BD",
        bone: "#F2F0EB",
        rule: "rgba(242,240,235,0.18)",
        signal: "#E5390A", // the only hue; as text it passes contrast on `ground` alone
      },
      fontFamily: {
        sans: ["Archivo", "'Zen Kaku Gothic New'", "system-ui", "sans-serif"],
        mono: [
          "'IBM Plex Mono'",
          "'Zen Kaku Gothic New'",
          "ui-monospace",
          "monospace",
        ],
        jp: ["'Zen Kaku Gothic New'", "system-ui", "sans-serif"],
        mincho: ["'Zen Old Mincho'", "Georgia", "serif"],
      },
      fontSize: {
        "display-xl": [
          "280px",
          { lineHeight: "0.82", letterSpacing: "-0.05em", fontWeight: "800" },
        ],
        "display-l": [
          "160px",
          { lineHeight: "0.86", letterSpacing: "-0.04em", fontWeight: "800" },
        ],
        head: [
          "96px",
          { lineHeight: "0.86", letterSpacing: "-0.045em", fontWeight: "800" },
        ],
        sub: [
          "56px",
          { lineHeight: "0.98", letterSpacing: "-0.03em", fontWeight: "700" },
        ],
        title: [
          "34px",
          { lineHeight: "1.1", letterSpacing: "-0.02em", fontWeight: "600" },
        ],
        "jp-accent": ["34px", { lineHeight: "1.3" }],
        body: ["15px", { lineHeight: "1.7" }],
        "body-jp": ["15px", { lineHeight: "1.9", letterSpacing: "0.01em" }],
        data: ["13px", { lineHeight: "1.5", letterSpacing: "0.12em" }],
        // 12px floor: nothing prints smaller.
        label: ["12px", { lineHeight: "1.55", letterSpacing: "0.2em" }],
      },
      letterSpacing: {
        label: "0.22em",
        data: "0.12em",
        btn: "0.16em",
        meta: "0.14em",
      },
      maxWidth: {
        content: "1248px",
        prose: "62ch",
      },
      transitionTimingFunction: {
        snap: "cubic-bezier(.2,0,0,1)",
        drive: "cubic-bezier(.65,0,.35,1)",
        cut: "steps(6,end)",
      },
      transitionDuration: {
        flick: "80ms",
        quick: "180ms",
        move: "420ms",
      },
    },
  },
  plugins: [],
};
