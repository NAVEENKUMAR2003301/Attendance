/** @type {import('tailwindcss').Config} */
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        page: token("page"),
        surface: token("surface"),
        subtle: token("subtle"),
        line: token("line"),
        ink: token("ink"),
        muted: token("muted"),
        brand: token("brand"),
        brand2: token("brand2"),
        gold: token("gold"),
        goldink: token("goldink"),
      },
      fontFamily: {
        sans: ['"Manrope Variable"', "system-ui", "sans-serif"],
        display: ['"Playfair Display Variable"', "Georgia", "serif"],
      },
      keyframes: {
        rise: { from: { opacity: 0, transform: "translateY(14px)" }, to: { opacity: 1, transform: "none" } },
        fade: { from: { opacity: 0 }, to: { opacity: 1 } },
        pop: { from: { opacity: 0, transform: "translateY(16px) scale(.97)" }, to: { opacity: 1, transform: "none" } },
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "25%": { transform: "translateX(-8px)" },
          "75%": { transform: "translateX(8px)" },
        },
        glint: { "0%": { backgroundPosition: "200% 0" }, "100%": { backgroundPosition: "-200% 0" } },
        drift: { "0%, 100%": { transform: "translate3d(0,0,0)" }, "50%": { transform: "translate3d(0,-24px,0)" } },
      },
      // "backwards" fill: no transform is left behind, so fixed popups stay centred
      animation: {
        rise: "rise .55s cubic-bezier(.2,.7,.2,1) backwards",
        fade: "fade .3s ease backwards",
        pop: "pop .35s cubic-bezier(.2,.8,.2,1) backwards",
        shake: "shake .4s ease-in-out",
        glint: "glint 7s linear infinite",
        drift: "drift 12s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
