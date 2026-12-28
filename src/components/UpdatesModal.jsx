import React, { useEffect, useState } from "react";
import Icon from "./Icon";
import Avatar from "./Avatar";
import UpdateList from "./UpdateList";
import { subscribeUpdates } from "../utils/storage";

export default function UpdatesModal({ initialDate, employees, onClose }) {
  const [date, setDate] = useState(initialDate);
  const [day, setDay] = useState({});
  useEffect(() => subscribeUpdates(date, setDay), [date]);
  const names = Object.keys(day).sort();

  return (
    <div className="modal-backdrop">
      <div className="modal-panel card w-full max-w-2xl p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="text-xl font-semibold text-ink">Work updates</h2>
          <button onClick={onClose} aria-label="Close" className="w-9 h-9 rounded-xl bg-subtle text-ink"><Icon name="cross" /></button>
        </div>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Date" className="rounded-xl border border-line bg-surface text-ink px-3 py-2 text-sm font-semibold mb-4" />
        <div className="space-y-5 max-h-[60vh] overflow-y-auto">
          {names.map((n) => (
            <div key={n}>
              <div className="flex items-center gap-2 mb-2">
                <Avatar name={n} src={employees.find((e) => e.name === n)?.photoUrl} />
                <span className="font-semibold text-ink">{n}</span>
              </div>
              <UpdateList list={day[n]} />
            </div>
          ))}
          {names.length === 0 && <p className="text-muted text-sm py-8 text-center">No updates were sent on this date.</p>}
        </div>
      </div>
    </div>
  );
}
