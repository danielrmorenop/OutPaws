const path = require("path")

module.exports = {
  darkMode: "class",
  presets: [require("@medusajs/ui-preset")],
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx}",
    "./src/pages/**/*.{js,ts,jsx,tsx}",
    "./src/components/**/*.{js,ts,jsx,tsx}",
    "./src/modules/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      transitionProperty: {
        width: "width margin",
        height: "height",
        bg: "background-color",
        display: "display opacity",
        visibility: "visibility",
        padding: "padding-top padding-right padding-bottom padding-left",
      },
      colors: {
        /* OutPaws "zine" group — Homepage (see TOKENS.md). Do not merge with dossier. */
        zine: {
          paper: "#EFE6D2",
          ink: "#3B2616",
          cobalt: "#4A6A9E",
          white: "#FFFDF6",
        },
        /* OutPaws "dossier" group — PDP + all other pages (see TOKENS.md). */
        dossier: {
          paper: "#F8F4E7",
          card: "#FFFDF7",
          band: "#EFE8D3",
          manila: "#E2D4A6",
          ink: "#3B2616",
          "ink-soft": "#6B5440",
          navy: "#3F5F98",
          stamp: "#B5382B",
        },
        grey: {
          0: "#FFFFFF",
          5: "#F9FAFB",
          10: "#F3F4F6",
          20: "#E5E7EB",
          30: "#D1D5DB",
          40: "#9CA3AF",
          50: "#6B7280",
          60: "#4B5563",
          70: "#374151",
          80: "#1F2937",
          90: "#111827",
        },
      },
      borderRadius: {
        none: "0px",
        soft: "2px",
        base: "4px",
        rounded: "8px",
        large: "16px",
        circle: "9999px",
      },
      maxWidth: {
        "8xl": "100rem",
      },
      // ------------------------------------------------------------------
      // Breakpoint taxonomy — P7 Step 0 (2026-12-16). Read before adding a prefix.
      //
      // Two scales are live in this codebase and they do NOT collide:
      //  1. The OutPaws names below (`extend.screens`): small:1024 / medium:1280 /
      //     large:1440 / xlarge:1680 / 2xlarge:1920. They were drawn against the
      //     1440px `.dc.html` artboards, so `small:` and up mean DESKTOP widths.
      //     53 usages exist — do not rename or repoint them.
      //  2. Tailwind's own defaults (sm/md/lg/xl/2xl = 640/768/1024/1280/1536),
      //     inherited because `@medusajs/ui-preset` exports no `theme.screens`
      //     (verified against the installed preset). 33 usages exist, almost all
      //     in starter components. Legacy, still working, no need to churn them.
      //
      // The gap that caused P7: nothing between 320px and 1024px, so a 390px phone
      // got styles written for 1024px+. Closed by the two explicit tiers below.
      //
      // NEW WORK USES ONLY THESE FOUR:
      //   (no prefix) = 320-639  phone — the mobile layout is the DEFAULT, write it first
      //   sm:         = 640      large phone / landscape
      //   md:         = 900      tablet
      //   small:      = 1024     desktop, i.e. the existing artboard-driven styles
      // Do not introduce bare `lg:` / `xl:` in new code: `small:` / `medium:` already
      // mean those widths here, and mixing the two taxonomies is how pages break.
      // ------------------------------------------------------------------
      screens: {
        "2xsmall": "320px",
        xsmall: "512px",
        sm: "640px",
        md: "900px",
        small: "1024px",
        medium: "1280px",
        large: "1440px",
        xlarge: "1680px",
        "2xlarge": "1920px",
      },
      fontSize: {
        "3xl": "2rem",
      },
      fontFamily: {
        /* OutPaws type tokens — CSS vars are set via next/font in src/app/layout.tsx (see TOKENS.md).
           Space Mono and IBM Plex Mono are intentionally exposed as SEPARATE tokens. */
        serif: ["var(--font-bodoni)", "var(--font-bodoni-italic)", "Didot", "serif"],
        space: ["var(--font-space-mono)", "ui-monospace", "monospace"],
        plex: ["var(--font-plex-mono)", "ui-monospace", "monospace"],
        stencil: ["var(--font-black-ops)", "Impact", "sans-serif"],
        sans: [
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Ubuntu",
          "sans-serif",
        ],
      },
      keyframes: {
        ring: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        "fade-in-right": {
          "0%": {
            opacity: "0",
            transform: "translateX(10px)",
          },
          "100%": {
            opacity: "1",
            transform: "translateX(0)",
          },
        },
        "fade-in-top": {
          "0%": {
            opacity: "0",
            transform: "translateY(-10px)",
          },
          "100%": {
            opacity: "1",
            transform: "translateY(0)",
          },
        },
        "fade-out-top": {
          "0%": {
            height: "100%",
          },
          "99%": {
            height: "0",
          },
          "100%": {
            visibility: "hidden",
          },
        },
        "accordion-slide-up": {
          "0%": {
            height: "var(--radix-accordion-content-height)",
            opacity: "1",
          },
          "100%": {
            height: "0",
            opacity: "0",
          },
        },
        "accordion-slide-down": {
          "0%": {
            "min-height": "0",
            "max-height": "0",
            opacity: "0",
          },
          "100%": {
            "min-height": "var(--radix-accordion-content-height)",
            "max-height": "none",
            opacity: "1",
          },
        },
        enter: {
          "0%": { transform: "scale(0.9)", opacity: 0 },
          "100%": { transform: "scale(1)", opacity: 1 },
        },
        leave: {
          "0%": { transform: "scale(1)", opacity: 1 },
          "100%": { transform: "scale(0.9)", opacity: 0 },
        },
        "slide-in": {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(0)" },
        },
      },
      animation: {
        ring: "ring 2.2s cubic-bezier(0.5, 0, 0.5, 1) infinite",
        "fade-in-right":
          "fade-in-right 0.3s cubic-bezier(0.5, 0, 0.5, 1) forwards",
        "fade-in-top": "fade-in-top 0.2s cubic-bezier(0.5, 0, 0.5, 1) forwards",
        "fade-out-top":
          "fade-out-top 0.2s cubic-bezier(0.5, 0, 0.5, 1) forwards",
        "accordion-open":
          "accordion-slide-down 300ms cubic-bezier(0.87, 0, 0.13, 1) forwards",
        "accordion-close":
          "accordion-slide-up 300ms cubic-bezier(0.87, 0, 0.13, 1) forwards",
        enter: "enter 200ms ease-out",
        "slide-in": "slide-in 1.2s cubic-bezier(.41,.73,.51,1.02)",
        leave: "leave 150ms ease-in forwards",
      },
    },
  },
  plugins: [require("tailwindcss-radix")()],
}
