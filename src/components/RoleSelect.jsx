import React from "react";
import Icon from "./Icon";

const ROLES = [
  { key: "employee", title: "Employee", text: "Check in and check out", icon: "user" },
  { key: "admin", title: "Admin", text: "Manage the team, password required", icon: "shield" },
];

export default function RoleSelect({ onSelect }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 pt-20 pb-8">
      <div className="text-center mb-10 animate-rise">
        <Icon name="crown" className="w-12 h-12 text-gold mx-auto mb-3" />
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-semibold text-ink">
          Attendance Portal
        </h1>
        <p className="mt-3 text-muted text-base sm:text-lg">
          Choose how you want to sign in
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-xl">
        {ROLES.map((r, i) => (
          <button
            key={r.key}
            onClick={() => onSelect(r.key)}
            style={{ animationDelay: `${150 + i * 120}ms` }}
            className="group animate-rise"
          >
            {/* arched doorway card */}
            <span className="relative flex flex-col items-center h-full card !rounded-t-[10rem] px-6 pt-12 pb-8 transition duration-300 group-hover:-translate-y-2 group-hover:border-gold">
              <span className="pointer-events-none absolute inset-2 rounded-t-[10rem] rounded-b-2xl border border-gold/35 transition-colors group-hover:border-gold" />
              <span className="w-20 h-20 rounded-full bg-gradient-to-br from-brand to-brand2 text-white border-2 border-gold flex items-center justify-center mb-5 transition-transform duration-300 group-hover:scale-110">
                <Icon name={r.icon} className="w-9 h-9" />
              </span>
              <span className="font-display text-2xl font-semibold text-ink">{r.title}</span>
              <span className="mt-2 text-sm text-muted">{r.text}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
