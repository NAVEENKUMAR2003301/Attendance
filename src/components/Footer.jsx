import React from "react";

const CONTACT_URL = "https://portfolio-hhdd.vercel.app/admin";

export default function Footer() {
  return (
    <footer className="w-full px-4 py-5 flex justify-center">
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 bg-white/75 backdrop-blur-md border border-white/70 rounded-2xl shadow-lg px-5 py-3 text-sm text-center">
        <span className="text-cyan-800 font-medium">
          For more projects, get in touch
        </span>
        <a
          href={CONTACT_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold shadow hover:scale-[1.03] focus:outline-none focus-visible:ring-4 focus-visible:ring-cyan-500/30 transition"
        >
          Contact Us <span aria-hidden="true">↗</span>
        </a>
      </div>
    </footer>
  );
}
