import React, { useState } from "react";
import Icon from "./Icon";
import { saveBreakType, deleteBreakType } from "../utils/storage";

const field = "rounded-xl border border-line bg-surface text-ink text-sm px-3 py-2 focus:outline-none focus:border-gold";

export default function BreakSettingsModal({ types, onClose }) {
  const [editing, setEditing] = useState(null); // null = adding
  const [name, setName] = useState("");
  const [minutes, setMinutes] = useState("15");
  const [error, setError] = useState("");

  const reset = () => {
    setEditing(null);
    setName("");
    setMinutes("15");
    setError("");
  };

  const submit = async (e) => {
    e.preventDefault();
    const mins = Number(minutes);
    if (!name.trim()) return setError("Enter a break name");
    if (!Number.isInteger(mins) || mins < 1 || mins > 180) return setError("Time limit must be 1 to 180 minutes");
    try {
      await saveBreakType(editing?.id, { name: name.trim(), minutes: mins, order: editing?.order });
      reset();
    } catch (err) {
      setError("Could not save: " + err.message);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-panel card w-full max-w-md p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-ink">Break time limits</h2>
          <button onClick={onClose} aria-label="Close" className="w-9 h-9 rounded-xl bg-subtle text-ink"><Icon name="cross" /></button>
        </div>
        <ul className="space-y-2 mb-5">
          {types.map((t) => (
            <li key={t.id} className="flex items-center gap-2 rounded-xl bg-subtle px-3 py-2">
              <span className="flex-1 min-w-0 text-sm text-ink font-semibold">{t.name}</span>
              <span className="text-sm text-muted tabular-nums">{t.minutes} min</span>
              <button aria-label={`Edit ${t.name}`} onClick={() => { setEditing(t); setName(t.name); setMinutes(String(t.minutes)); }} className="w-8 h-8 rounded-lg bg-surface text-goldink">
                <Icon name="edit" />
              </button>
              <button aria-label={`Delete ${t.name}`} onClick={async () => { if (window.confirm(`Delete "${t.name}"?`)) { await deleteBreakType(t.id); if (editing?.id === t.id) reset(); } }} className="w-8 h-8 rounded-lg bg-surface text-rose-600 dark:text-rose-300">
                <Icon name="trash" />
              </button>
            </li>
          ))}
          {types.length === 0 && <li className="text-sm text-muted">No breaks yet. Add one below.</li>}
        </ul>
        <form onSubmit={submit} className="space-y-2">
          <div className="flex gap-2">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Break name" aria-label="Break name" maxLength={40} className={`${field} flex-1 min-w-0`} />
            <input type="number" value={minutes} onChange={(e) => setMinutes(e.target.value)} aria-label="Limit in minutes" min="1" max="180" className={`${field} w-20`} />
          </div>
          {error && <p className="text-sm font-semibold text-rose-600 dark:text-rose-300">{error}</p>}
          <div className="flex gap-2">
            {editing && <button type="button" onClick={reset} className="flex-1 rounded-xl bg-subtle text-ink font-semibold py-2.5 text-sm">Cancel edit</button>}
            <button type="submit" className="btn-primary flex-1 rounded-xl font-bold py-2.5 text-sm">{editing ? "Save changes" : "Add break"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
