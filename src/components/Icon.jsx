import React from "react";

const PATHS = {
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21c0-4 4-6 8-6s8 2 8 6",
  users: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 21c0-4 3-6 7-6s7 2 7 6M16 3.5a4 4 0 0 1 0 7.5M18 15c2.5.6 4 2.6 4 6",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.500-1-8-4-8-9V6l8-3ZM8.5 12l2.5 2.500 4.500-5",
  lock: "M6 11h12v10H6zM8.5 11V7.500a3.500 3.500 0 0 1 7 0V11",
  search: "M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13ZM15.500 15.500 21 21",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2",
  check: "M5 12.500 10 17.500 19 7",
  cross: "M6 6l12 12M18 6 6 18",
  plus: "M12 5v14M5 12h14",
  gear: "M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4",
  upload: "M12 16V4M7 9l5-5 5 5M4 20h16",
  download: "M12 4v12M7 11l5 5 5-5M4 20h16",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14",
  chart: "M5 20V10M12 20V4M19 20v-7",
  edit: "M4 20h4L19 9l-4-4L4 16v4ZM13.500 6.500l4 4",
  calendar: "M4 6h16v15H4zM4 10h16M8 3v5M16 3v5",
  alert: "M12 4 2 20h20L12 4ZM12 10v5M12 17.500v.500",
  sun: "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500 19 19M5 19l1.500-1.500M17.500 6.500 19 5",
  moon: "M20 14.500A8 8 0 0 1 9.500 4 8 8 0 1 0 20 14.500Z",
  crown: "M3 8l4.500 4L12 5l4.500 7L21 8l-2 11H5L3 8Z",
  exit: "M14 4h5v16h-5M4 12h11M11 8l4 4-4 4",
  arrow: "M19 12H5M11 6l-6 6 6 6",
};

export default function Icon({ name, className = "w-[1.1em] h-[1.1em]" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`inline-block shrink-0 ${className}`}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
