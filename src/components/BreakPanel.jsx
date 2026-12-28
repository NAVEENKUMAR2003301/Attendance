import React from "react";
import Icon from "./Icon";
import { startBreak, endBreak } from "../utils/storage";
import { formatTime, prettyTime } from "../utils/timeUtils";
import { minutesBetween, computeDay, formatMins } from "../utils/hours";

export default function BreakPanel({ date, employee, record, types }) {
  const now = formatTime();
  const taken = record.breaks || {};
  const running = Object.keys(taken).find((id) => !taken[id].end);
  const day = computeDay(record, now);
  const working = record.checkIn && !record.checkOut;
  // include breaks already taken even if the admin has since deleted that type
  const rows = [
    ...types,
    ...Object.keys(taken).filter((id) => !types.some((t) => t.id === id)).map((id) => ({ id, name: taken[id].name, minutes: taken[id].limit })),
  ];

  return (
    <section className="rounded-2xl border border-line p-4 sm:p-5">
      <h2 className="text-lg font-semibold text-ink">Breaks</h2>
      <p className="text-xs text-muted mb-3">Take each one when it suits you, once a day.</p>

      <ul className="space-y-2">
        {rows.map((type) => {
          const b = taken[type.id];
          const used = b ? minutesBetween(b.start, b.end || record.checkOut || now) : 0;
          const over = b && used > b.limit;
          return (
            <li key={type.id} className="flex items-center gap-3 rounded-xl bg-subtle px-3 py-2.5">
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-ink">{type.name}</div>
                <div className={`text-xs ${over ? "text-rose-600 dark:text-rose-300 font-semibold" : "text-muted"}`}>
                  {!b
                    ? `${type.minutes} min`
                    : `${prettyTime(b.start)}${b.end ? ` to ${prettyTime(b.end)}` : ""}, ${used} of ${b.limit} min${over ? ` (${used - b.limit} over)` : ""}`}
                </div>
              </div>
              {!b && (
                <button
                  disabled={!working || !!running}
                  onClick={() => startBreak(date, employee, type, formatTime())}
                  className="btn-primary px-4 py-2 rounded-lg text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Start
                </button>
              )}
              {b && !b.end && !record.checkOut && (
                <button onClick={() => endBreak(date, employee, type.id, formatTime())} className="px-4 py-2 rounded-lg text-xs font-bold bg-gold text-white animate-pulse">
                  End break
                </button>
              )}
              {b?.end && <Icon name="check" className="w-5 h-5 text-emerald-600 dark:text-emerald-300" />}
            </li>
          );
        })}
        {rows.length === 0 && <li className="text-sm text-muted">No breaks are set up.</li>}
      </ul>

      {record.checkIn && (
        <dl className="grid grid-cols-3 gap-2 mt-4 text-center">
          {[["Total time", day.gross], ["Breaks", day.breakMins], ["Work time", day.net]].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-line py-2">
              <dt className="text-xs text-muted">{label}</dt>
              <dd className="font-display text-lg font-semibold text-ink tabular-nums">{formatMins(value)}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
