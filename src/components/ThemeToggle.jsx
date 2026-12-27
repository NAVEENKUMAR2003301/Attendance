import React, { useState } from "react";
import Icon from "./Icon";

export default function ThemeToggle() {
  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains("dark")
  );

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // storage blocked: theme still applies for this visit
    }
  };

  const label = dark ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="absolute top-4 right-4 z-20 w-11 h-11 rounded-full bg-surface border border-gold/50 text-goldink shadow-lg flex items-center justify-center hover:rotate-12 hover:scale-105 transition"
    >
      <span key={String(dark)} className="animate-pop flex">
        <Icon name={dark ? "sun" : "moon"} className="w-5 h-5" />
      </span>
    </button>
  );
}
