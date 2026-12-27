import React from "react";

/* Corner fan of concentric arcs, like a palace rosette */
function Rosette({ className }) {
  return (
    <svg viewBox="0 0 200 200" className={`absolute text-gold animate-drift ${className}`} fill="none" stroke="currentColor">
      {[30, 52, 74, 96].map((r) => (
        <circle key={r} cx="100" cy="100" r={r} strokeWidth=".6" />
      ))}
      {Array.from({ length: 16 }).map((_, i) => (
        <path
          key={i}
          d="M100 4C112 34 112 52 100 70C88 52 88 34 100 4Z"
          strokeWidth=".7"
          transform={`rotate(${i * 22.5} 100 100)`}
        />
      ))}
    </svg>
  );
}

export default function RoyalBackground({ children, ornate = false }) {
  return (
    <div className="relative isolate min-h-screen w-full overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgb(var(--brand2)/.22),transparent_60%)]" />
        {/* jali lattice, only visible near the top */}
        <svg className="absolute inset-x-0 top-0 h-[560px] w-full text-gold opacity-25 [mask-image:linear-gradient(to_bottom,black,transparent)]">
          <defs>
            <pattern id="jali" width="56" height="56" patternUnits="userSpaceOnUse">
              <path d="M28 0Q28 28 56 28Q28 28 28 56Q28 28 0 28Q28 28 28 0Z" fill="none" stroke="currentColor" strokeWidth=".8" />
              <circle cx="28" cy="28" r="2" fill="currentColor" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#jali)" />
        </svg>
        {ornate && (
          <>
            <Rosette className="w-80 md:w-[30rem] -left-32 md:-left-44 bottom-10 opacity-30" />
            <Rosette className="w-72 md:w-[26rem] -right-32 md:-right-40 top-24 opacity-30" />
          </>
        )}
      </div>
      {children}
    </div>
  );
}
