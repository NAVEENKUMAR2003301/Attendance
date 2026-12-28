import React from "react";

export default function Avatar({ name, src, size = "w-9 h-9 text-xs" }) {
  const initials = name.split(" ").filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  return src ? (
    <img src={src} alt="" className={`${size} shrink-0 rounded-full object-cover border-2 border-gold`} />
  ) : (
    <span className={`${size} shrink-0 rounded-full bg-gradient-to-br from-brand to-brand2 text-white font-bold flex items-center justify-center`}>
      {initials}
    </span>
  );
}
