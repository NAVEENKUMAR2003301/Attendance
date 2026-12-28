import React from "react";

const CONTACT_URL = "https://portfolio-hhdd.vercel.app/";

export default function Footer() {
  return (
    <footer className="w-full px-4 pb-6 pt-4 flex flex-col items-center gap-3">
      <div className="h-px w-40 bg-gradient-to-r from-transparent via-gold to-transparent" />
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm text-center">
        <span className="text-muted font-medium">For more projects, get in touch*</span>
        <a
          href={CONTACT_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary inline-flex items-center px-5 py-2 rounded-full font-semibold"
        >
          Contact us
        </a>
      </div>
    </footer>
  );
}
