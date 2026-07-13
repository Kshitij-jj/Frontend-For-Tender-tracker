/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#6D3EF5",
          50: "#F3EEFE",
          100: "#E6DCFD",
          500: "#7C4FF6",
          600: "#6D3EF5",
          700: "#5A2CE0",
        },
        success: {
          DEFAULT: "#12D98A",
          50: "#E8FCF3",
          700: "#0B8F5C",
        },
        info: {
          DEFAULT: "#48BDF2",
          50: "#EAF7FE",
          700: "#1D80B4",
        },
        warning: {
          DEFAULT: "#F5C542",
          50: "#FEF8E7",
          700: "#8A6410",
        },
        ink: {
          900: "#0F172A",
          600: "#475569",
          400: "#64748B",
        },
        line: "#E7EAF0",
        surface: "#FAFAFC",
      },
      fontFamily: {
        sans: [
          "Inter",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(15,23,42,0.04), 0 8px 24px -12px rgba(15,23,42,0.18)",
        softer: "0 1px 2px rgba(15,23,42,0.04)",
      },
    },
  },
  plugins: [],
}
